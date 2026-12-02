import {
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { AuthorizationService } from './authorization.service.js';

import {
  SYSTEM_PERMISSION,
  isPermissionCode,
  type PermissionCode,
} from './permission-catalog.js';

import {
  PERMISSIONS_METADATA_KEY,
  createPermissionRequirement,
  type PermissionRequirement,
} from './permissions.decorator.js';

interface AuthenticatedRequest {
  user?: {
    userId?: unknown;
    username?: unknown;
  };
}

function validUserId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

function validateRequirement(
  value: unknown,
): PermissionRequirement {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new ForbiddenException(
      'Invalid permission configuration',
    );
  }

  const candidate =
    value as Partial<PermissionRequirement>;

  try {
    return createPermissionRequirement(
      candidate.mode as PermissionRequirement['mode'],
      candidate.permissions as readonly PermissionCode[],
    );
  } catch {
    throw new ForbiddenException(
      'Invalid permission configuration',
    );
  }
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorization: AuthorizationService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    if (context.getType() !== 'http') {
      throw new ForbiddenException(
        'Unsupported authorization context',
      );
    }

    const request =
      context.switchToHttp().getRequest<AuthenticatedRequest>();

    const identity = request?.user;

    if (
      !identity ||
      !validUserId(identity.userId) ||
      typeof identity.username !== 'string' ||
      identity.username.trim().length === 0 ||
      identity.username !== identity.username.trim()
    ) {
      throw new UnauthorizedException(
        'Authentication required',
      );
    }

    const targets = [
      context.getClass(),
      context.getHandler(),
    ];

    const requirements: PermissionRequirement[] = [];

    for (const target of targets) {
      const metadata = this.reflector.get<unknown>(
        PERMISSIONS_METADATA_KEY,
        target,
      );

      if (
        metadata !== undefined ||
        Reflect.hasMetadata(
          PERMISSIONS_METADATA_KEY,
          target,
        )
      ) {
        requirements.push(
          validateRequirement(metadata),
        );
      }
    }

    if (requirements.length === 0) {
      throw new ForbiddenException(
        'Permission requirements are missing',
      );
    }

    let access: Awaited<
      ReturnType<AuthorizationService['getEffectiveAccess']>
    >;

    try {
      access =
        await this.authorization.getEffectiveAccess(
          identity.userId,
        );
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new ServiceUnavailableException(
        'Authorization service unavailable',
      );
    }

    if (
      !access ||
      access.userId !== identity.userId ||
      !Array.isArray(access.permissions)
    ) {
      throw new ForbiddenException(
        'Invalid authorization result',
      );
    }

    const granted = new Set<PermissionCode>();

    for (const permission of access.permissions) {
      if (!isPermissionCode(permission)) {
        throw new ForbiddenException(
          'Invalid authorization result',
        );
      }

      granted.add(permission);
    }

    if (!granted.has(SYSTEM_PERMISSION.ADMIN_ACCESS)) {
      throw new ForbiddenException(
        'Administration access denied',
      );
    }

    for (const requirement of requirements) {
      const allowed =
        requirement.mode === 'ALL'
          ? requirement.permissions.every(
              (permission) => granted.has(permission),
            )
          : requirement.permissions.some(
              (permission) => granted.has(permission),
            );

      if (!allowed) {
        throw new ForbiddenException(
          'Insufficient permissions',
        );
      }
    }

    return true;
  }
}
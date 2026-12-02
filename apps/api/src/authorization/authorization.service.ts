import {
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import {
  ROLE_CATALOG,
  SYSTEM_PERMISSION,
  isPermissionCode,
  type PermissionCode,
  type RoleName,
} from './permission-catalog.js';

export interface EffectiveAccess {
  readonly userId: string;
  readonly roles: readonly RoleName[];
  readonly permissions: readonly PermissionCode[];
}

const knownRoles = new Map(
  ROLE_CATALOG.map((role) => [
    role.name,
    new Set<PermissionCode>(role.permissions),
  ]),
);

@Injectable()
export class AuthorizationService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async getEffectiveAccess(
    userId: string,
  ): Promise<EffectiveAccess> {
    if (
      typeof userId !== 'string' ||
      userId.trim().length === 0 ||
      userId.length > 36
    ) {
      throw new UnauthorizedException(
        'Authentication required',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        status: true,
        roles: {
          select: {
            role: {
              select: {
                name: true,
                permissions: {
                  select: {
                    permission: {
                      select: {
                        code: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || user.id !== userId || user.status !== 'ACTIVE') {
      throw new UnauthorizedException(
        'Account is unavailable',
      );
    }

    const roles = new Set<RoleName>();

    const permissions =
      new Set<PermissionCode>();

    for (const assignment of user.roles) {
      const role = assignment.role;

      const roleName = role.name as RoleName;

      const allowedPermissions =
        knownRoles.get(roleName);

      if (!allowedPermissions) {
        throw new ForbiddenException(
          'Invalid authorization configuration',
        );
      }

      roles.add(roleName);

      for (const mapping of role.permissions) {
        const code = mapping.permission.code;

        if (
          !isPermissionCode(code) ||
          !allowedPermissions.has(code)
        ) {
          throw new ForbiddenException(
            'Invalid authorization configuration',
          );
        }

        permissions.add(code);
      }
    }

    return Object.freeze({
      userId: user.id,
      roles: Object.freeze(
        [...roles].sort(),
      ),
      permissions: Object.freeze(
        [...permissions].sort(),
      ),
    });
  }

  async hasPermission(
    userId: string,
    permission: PermissionCode,
  ): Promise<boolean> {
    if (!isPermissionCode(permission)) {
      return false;
    }

    const access =
      await this.getEffectiveAccess(userId);

    return access.permissions.includes(
      permission,
    );
  }

  async hasAllPermissions(
    userId: string,
    required: readonly PermissionCode[],
  ): Promise<boolean> {
    if (!Array.isArray(required)) {
      return false;
    }

    const snapshot = [...required];

    if (
      snapshot.length === 0 ||
      !snapshot.every(isPermissionCode)
    ) {
      return false;
    }

    const access =
      await this.getEffectiveAccess(userId);

    const granted = new Set(
      access.permissions,
    );

    return snapshot.every(
      (permission) => granted.has(permission),
    );
  }

  async hasAnyPermission(
    userId: string,
    required: readonly PermissionCode[],
  ): Promise<boolean> {
    if (!Array.isArray(required)) {
      return false;
    }

    const snapshot = [...required];

    if (
      snapshot.length === 0 ||
      !snapshot.every(isPermissionCode)
    ) {
      return false;
    }

    const access =
      await this.getEffectiveAccess(userId);

    const granted = new Set(
      access.permissions,
    );

    return snapshot.some(
      (permission) => granted.has(permission),
    );
  }

  async canAccessAdmin(
    userId: string,
  ): Promise<boolean> {
    return this.hasPermission(
      userId,
      SYSTEM_PERMISSION.ADMIN_ACCESS,
    );
  }
}
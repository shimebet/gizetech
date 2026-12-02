import {
  Controller,
  ForbiddenException,
  Get,
  Header,
  Req,
  ServiceUnavailableException,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import {
  AuthorizationService,
  type EffectiveAccess,
} from '../authorization/authorization.service.js';

import {
  SYSTEM_PERMISSION,
} from '../authorization/permission-catalog.js';

import {
  RequireAdminAccess,
} from '../authorization/permissions.decorator.js';

import {
  PermissionsGuard,
} from '../authorization/permissions.guard.js';

interface AdminRequest {
  user?: {
    userId: string;
    username: string;
  };
}

@Controller('admin')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequireAdminAccess()
export class AdminController {
  constructor(
    private readonly authorization: AuthorizationService,
  ) {}

  @Get('access')
  @Header('Cache-Control', 'no-store')
  async getAccess(
    @Req() request: AdminRequest,
  ): Promise<EffectiveAccess> {
    const userId = request?.user?.userId;

    if (
      typeof userId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        userId,
      )
    ) {
      throw new UnauthorizedException(
        'Authentication required',
      );
    }

    let access: EffectiveAccess;

    try {
      access =
        await this.authorization.getEffectiveAccess(
          userId,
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
      access.userId !== userId ||
      !Array.isArray(access.permissions) ||
      !access.permissions.includes(
        SYSTEM_PERMISSION.ADMIN_ACCESS,
      )
    ) {
      throw new ForbiddenException(
        'Administration access denied',
      );
    }

    return Object.freeze({
      userId: access.userId,
      roles: Object.freeze([...access.roles]),
      permissions: Object.freeze(
        [...access.permissions],
      ),
    });
  }
}
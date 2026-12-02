import {
  Controller,
  Get,
  Header,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import {
  RequireAdminAccess,
  RequirePermissions,
} from '../authorization/permissions.decorator.js';

import {
  PermissionsGuard,
} from '../authorization/permissions.guard.js';

import {
  SYSTEM_PERMISSION,
} from '../authorization/permission-catalog.js';

import {
  DashboardService,
  type DashboardOverview,
} from './dashboard.service.js';

interface DashboardRequest {
  user?: {
    userId: string;
    username: string;
  };
}

@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequireAdminAccess()
export class DashboardController {
  constructor(
    private readonly dashboard: DashboardService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions(SYSTEM_PERMISSION.DASHBOARD_READ)
  async getOverview(
    @Req() request: DashboardRequest,
  ): Promise<DashboardOverview> {
    const userId = request?.user?.userId;
    const username = request?.user?.username;

    if (
      typeof userId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        userId,
      ) ||
      typeof username !== 'string' ||
      username.trim().length === 0
    ) {
      throw new UnauthorizedException(
        'Authentication required',
      );
    }

    return this.dashboard.getOverview(userId);
  }
}
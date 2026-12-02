import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module.js';

import {
  AuthorizationModule,
} from '../authorization/authorization.module.js';

import {
  PrismaModule,
} from '../prisma/prisma.module.js';

import { AdminController } from './admin.controller.js';

import {
  DashboardController,
} from './dashboard.controller.js';

import {
  DashboardService,
} from './dashboard.service.js';

@Module({
  imports: [
    AuthModule,
    AuthorizationModule,
    PrismaModule,
  ],
  controllers: [
    AdminController,
    DashboardController,
  ],
  providers: [
    DashboardService,
  ],
})
export class AdminModule {}
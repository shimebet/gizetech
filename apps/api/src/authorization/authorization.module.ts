import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthorizationService } from './authorization.service.js';
import { PermissionsGuard } from './permissions.guard.js';

@Module({
  imports: [PrismaModule],
  providers: [
    AuthorizationService,
    PermissionsGuard,
  ],
  exports: [
    AuthorizationService,
    PermissionsGuard,
  ],
})
export class AuthorizationModule {}
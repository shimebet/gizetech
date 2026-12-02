import {
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthorizationService } from '../authorization/authorization.service.js';
import type { PermissionCode } from '../authorization/permission-catalog.js';

export interface DashboardUserStatistics {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
}

export interface DashboardAdministratorStatistics {
  activeAdministrators: number;
}

export interface DashboardAuthorizationStatistics {
  roles?: number;
  permissions?: number;
}

export interface DashboardNewsStatistics {
  total: number;
  draft: number;
  review: number;
  published: number;
  archived: number;
  categories: number;
}

export interface DashboardAuditStatistics {
  total: number;
  last24Hours: number;
  last7Days: number;
}

export interface DashboardOverview {
  generatedAt: string;
  users?: DashboardUserStatistics;
  administrators?: DashboardAdministratorStatistics;
  authorization?: DashboardAuthorizationStatistics;
  news?: DashboardNewsStatistics;
  audit?: DashboardAuditStatistics;
}

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authorization: AuthorizationService,
  ) {}

  async getOverview(userId: string): Promise<DashboardOverview> {
    try {
      const access =
        await this.authorization.getEffectiveAccess(userId);

      if (
        access.userId !== userId ||
        !Array.isArray(access.permissions)
      ) {
        throw new ForbiddenException(
          'Dashboard access denied.',
        );
      }

      const permissions = new Set(access.permissions);

      const has = (permission: PermissionCode): boolean =>
        permissions.has(permission);

      if (
        !has('admin.access') ||
        !has('dashboard.read')
      ) {
        throw new ForbiddenException(
          'Dashboard access denied.',
        );
      }

      return await this.prisma.$transaction(
        async (tx) => {
          const now = new Date();

          const overview: DashboardOverview = {
            generatedAt: now.toISOString(),
          };

          if (has('users.read')) {
            const [
              total,
              active,
              inactive,
              suspended,
            ] = await Promise.all([
              tx.user.count(),
              tx.user.count({
                where: { status: 'ACTIVE' },
              }),
              tx.user.count({
                where: { status: 'INACTIVE' },
              }),
              tx.user.count({
                where: { status: 'SUSPENDED' },
              }),
            ]);

            overview.users = {
              total,
              active,
              inactive,
              suspended,
            };
          }

          if (
            has('users.read') &&
            has('roles.read')
          ) {
            const activeAdministrators =
              await tx.user.count({
                where: {
                  status: 'ACTIVE',
                  roles: {
                    some: {
                      role: {
                        permissions: {
                          some: {
                            permission: {
                              code: 'admin.access',
                            },
                          },
                        },
                      },
                    },
                  },
                },
              });

            overview.administrators = {
              activeAdministrators,
            };
          }

          if (
            has('roles.read') ||
            has('permissions.read')
          ) {
            const authorization:
              DashboardAuthorizationStatistics = {};

            if (has('roles.read')) {
              authorization.roles =
                await tx.role.count();
            }

            if (has('permissions.read')) {
              authorization.permissions =
                await tx.permission.count();
            }

            overview.authorization = authorization;
          }

          if (has('news.read')) {
            const [
              total,
              draft,
              review,
              published,
              archived,
              categories,
            ] = await Promise.all([
              tx.newsArticle.count(),
              tx.newsArticle.count({
                where: { status: 'DRAFT' },
              }),
              tx.newsArticle.count({
                where: { status: 'REVIEW' },
              }),
              tx.newsArticle.count({
                where: { status: 'PUBLISHED' },
              }),
              tx.newsArticle.count({
                where: { status: 'ARCHIVED' },
              }),
              tx.newsCategory.count(),
            ]);

            overview.news = {
              total,
              draft,
              review,
              published,
              archived,
              categories,
            };
          }

          if (has('audit.read')) {
            const dayAgo = new Date(
              now.getTime() - 24 * 60 * 60 * 1000,
            );

            const weekAgo = new Date(
              now.getTime() - 7 * 24 * 60 * 60 * 1000,
            );

            const [
              total,
              last24Hours,
              last7Days,
            ] = await Promise.all([
              tx.auditLog.count(),
              tx.auditLog.count({
                where: {
                  createdAt: {
                    gte: dayAgo,
                    lte: now,
                  },
                },
              }),
              tx.auditLog.count({
                where: {
                  createdAt: {
                    gte: weekAgo,
                    lte: now,
                  },
                },
              }),
            ]);

            overview.audit = {
              total,
              last24Hours,
              last7Days,
            };
          }

          return overview;
        },
        {
          isolationLevel: 'RepeatableRead',
          maxWait: 5000,
          timeout: 15000,
        },
      );
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      throw new ServiceUnavailableException(
        'Dashboard statistics are temporarily unavailable.',
      );
    }
  }
}
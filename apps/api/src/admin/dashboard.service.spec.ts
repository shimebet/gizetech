import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { AuthorizationService } from '../authorization/authorization.service.js';
import type { PermissionCode } from '../authorization/permission-catalog.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';

const BASE: PermissionCode[] = [
  'admin.access',
  'dashboard.read',
];

const FULL: PermissionCode[] = [
  ...BASE,
  'users.read',
  'roles.read',
  'permissions.read',
  'news.read',
  'audit.read',
];

interface QueryCall {
  model: string;
  args: unknown;
}

interface MockOptions {
  permissions?: PermissionCode[];
  userId?: string;
  invalidPermissions?: boolean;
  zero?: boolean;
  databaseError?: Error;
  authorizationError?: Error;
}

function createFixture(options: MockOptions = {}) {
  const calls: QueryCall[] = [];
  const transactions: unknown[] = [];

  let permissions = options.permissions ?? FULL;
  let authorizationCalls = 0;

  function count(model: string, value: number) {
    return async (args?: unknown): Promise<number> => {
      calls.push({ model, args });
      return options.zero ? 0 : value;
    };
  }

  const tx = {
    user: {
      count: async (
        args?: {
          where?: {
            status?: string;
            roles?: unknown;
          };
        },
      ) => {
        calls.push({ model: 'user', args });

        if (options.zero) return 0;

        if (args?.where?.roles) return 2;

        switch (args?.where?.status) {
          case 'ACTIVE':
            return 8;
          case 'INACTIVE':
            return 1;
          case 'SUSPENDED':
            return 1;
          default:
            return 10;
        }
      },
    },

    role: {
      count: count('role', 6),
    },

    permission: {
      count: count('permission', 82),
    },

    newsArticle: {
      count: async (
        args?: { where?: { status?: string } },
      ) => {
        calls.push({ model: 'newsArticle', args });

        if (options.zero) return 0;

        switch (args?.where?.status) {
          case 'DRAFT':
            return 3;
          case 'REVIEW':
            return 2;
          case 'PUBLISHED':
            return 6;
          case 'ARCHIVED':
            return 1;
          default:
            return 12;
        }
      },
    },

    newsCategory: {
      count: count('newsCategory', 4),
    },

    auditLog: {
      count: async (
        args?: {
          where?: {
            createdAt?: {
              gte: Date;
              lte: Date;
            };
          };
        },
      ) => {
        calls.push({ model: 'auditLog', args });

        if (options.zero) return 0;

        const window = args?.where?.createdAt;

        if (!window) return 100;

        const duration =
          window.lte.getTime() -
          window.gte.getTime();

        return duration === 86400000 ? 5 : 25;
      },
    },
  };

  const prisma = {
    $transaction: async (
      callback: (client: typeof tx) => Promise<unknown>,
      config: unknown,
    ) => {
      transactions.push(config);

      if (options.databaseError) {
        throw options.databaseError;
      }

      return callback(tx);
    },
  };

  const authorization = {
    getEffectiveAccess: async () => {
      authorizationCalls++;

      if (options.authorizationError) {
        throw options.authorizationError;
      }

      return {
        userId: options.userId ?? USER_ID,
        roles: ['SUPER_ADMIN'],
        permissions: options.invalidPermissions
          ? null
          : permissions,
      };
    },
  };

  const service = new DashboardService(
    prisma as unknown as PrismaService,
    authorization as unknown as AuthorizationService,
  );

  return {
    service,
    calls,
    transactions,

    setPermissions(value: PermissionCode[]) {
      permissions = value;
    },

    getAuthorizationCalls() {
      return authorizationCalls;
    },
  };
}

test('DS01 returns complete dashboard statistics', async () => {
  const f = createFixture();
  const result = await f.service.getOverview(USER_ID);

  assert.ok(Number.isFinite(Date.parse(result.generatedAt)));

  assert.deepEqual(result.users, {
    total: 10,
    active: 8,
    inactive: 1,
    suspended: 1,
  });

  assert.deepEqual(result.administrators, {
    activeAdministrators: 2,
  });

  assert.deepEqual(result.authorization, {
    roles: 6,
    permissions: 82,
  });

  assert.deepEqual(result.news, {
    total: 12,
    draft: 3,
    review: 2,
    published: 6,
    archived: 1,
    categories: 4,
  });

  assert.deepEqual(result.audit, {
    total: 100,
    last24Hours: 5,
    last7Days: 25,
  });

  assert.equal(f.transactions.length, 1);
  assert.equal(f.getAuthorizationCalls(), 1);
  assert.equal(f.calls.length, 16);
});

test('DS02 omits all unauthorized sections', async () => {
  const f = createFixture({ permissions: BASE });
  const result = await f.service.getOverview(USER_ID);

  assert.deepEqual(Object.keys(result), ['generatedAt']);
  assert.equal(f.calls.length, 0);
});

test('DS03 requires explicit administrator permission', async () => {
  const f = createFixture({
    permissions: ['dashboard.read'],
  });

  await assert.rejects(
    f.service.getOverview(USER_ID),
    ForbiddenException,
  );

  assert.equal(f.transactions.length, 0);
});

test('DS04 requires explicit dashboard permission', async () => {
  const f = createFixture({
    permissions: ['admin.access'],
  });

  await assert.rejects(
    f.service.getOverview(USER_ID),
    ForbiddenException,
  );

  assert.equal(f.transactions.length, 0);
});

test('DS05 rejects mismatched effective identity', async () => {
  const f = createFixture({
    userId: '22222222-2222-4222-8222-222222222222',
  });

  await assert.rejects(
    f.service.getOverview(USER_ID),
    ForbiddenException,
  );

  assert.equal(f.calls.length, 0);
});

test('DS06 rejects invalid permission collections', async () => {
  const f = createFixture({
    invalidPermissions: true,
  });

  await assert.rejects(
    f.service.getOverview(USER_ID),
    ForbiddenException,
  );

  assert.equal(f.transactions.length, 0);
});

test('DS07 exposes user statistics only when permitted', async () => {
  const f = createFixture({
    permissions: [...BASE, 'users.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  assert.equal(result.users?.total, 10);
  assert.equal(result.users?.active, 8);
  assert.equal(result.users?.inactive, 1);
  assert.equal(result.users?.suspended, 1);

  assert.equal(result.administrators, undefined);
  assert.equal(result.authorization, undefined);
  assert.equal(result.news, undefined);
  assert.equal(result.audit, undefined);

  assert.equal(f.calls.length, 4);
  assert.ok(f.calls.every((call) => call.model === 'user'));
});

test('DS08 counts active accounts with admin access mappings', async () => {
  const f = createFixture({
    permissions: [...BASE, 'users.read', 'roles.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  assert.equal(
    result.administrators?.activeAdministrators,
    2,
  );

  assert.ok(
    f.calls.some(
      (call) =>
        call.model === 'user' &&
        (JSON.stringify(call.args) ?? '').includes('admin.access'),
    ),
  );

  assert.equal(result.authorization?.roles, 6);
  assert.equal(result.authorization?.permissions, undefined);
});

test('DS09 role read alone cannot expose administrator count', async () => {
  const f = createFixture({
    permissions: [...BASE, 'roles.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  assert.equal(result.administrators, undefined);
  assert.equal(result.users, undefined);
  assert.equal(f.calls.some((call) => call.model === 'user'), false);
});

test('DS10 returns only permitted role statistics', async () => {
  const f = createFixture({
    permissions: [...BASE, 'roles.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  assert.deepEqual(result.authorization, { roles: 6 });
  assert.deepEqual(f.calls.map((call) => call.model), ['role']);
});

test('DS11 returns only permitted permission statistics', async () => {
  const f = createFixture({
    permissions: [...BASE, 'permissions.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  assert.deepEqual(result.authorization, { permissions: 82 });
  assert.deepEqual(
    f.calls.map((call) => call.model),
    ['permission'],
  );
});

test('DS12 returns permitted news statistics', async () => {
  const f = createFixture({
    permissions: [...BASE, 'news.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  assert.deepEqual(result.news, {
    total: 12,
    draft: 3,
    review: 2,
    published: 6,
    archived: 1,
    categories: 4,
  });

  assert.equal(result.users, undefined);
  assert.equal(result.audit, undefined);
  assert.equal(f.calls.length, 6);

  assert.ok(
    f.calls.every(
      (call) =>
        call.model === 'newsArticle' ||
        call.model === 'newsCategory',
    ),
  );
});

test('DS13 returns permitted audit statistics', async () => {
  const f = createFixture({
    permissions: [...BASE, 'audit.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  assert.deepEqual(result.audit, {
    total: 100,
    last24Hours: 5,
    last7Days: 25,
  });

  assert.equal(f.calls.length, 3);
  assert.ok(f.calls.every((call) => call.model === 'auditLog'));
});

test('DS14 uses exact audit time windows', async () => {
  const f = createFixture({
    permissions: [...BASE, 'audit.read'],
  });

  const result = await f.service.getOverview(USER_ID);

  const windows = f.calls
    .filter((call) => call.args !== undefined)
    .map((call) => {
      const args = call.args as {
        where: {
          createdAt: {
            gte: Date;
            lte: Date;
          };
        };
      };

      return args.where.createdAt;
    });

  assert.equal(windows.length, 2);

  for (const window of windows) {
    assert.equal(
      window.lte.toISOString(),
      result.generatedAt,
    );
  }

  const durations = windows.map(
    (window) =>
      window.lte.getTime() - window.gte.getTime(),
  );

  assert.deepEqual(durations, [
    24 * 60 * 60 * 1000,
    7 * 24 * 60 * 60 * 1000,
  ]);
});

test('DS15 preserves legitimate zero counts', async () => {
  const f = createFixture({ zero: true });
  const result = await f.service.getOverview(USER_ID);

  assert.deepEqual(result.users, {
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
  });

  assert.deepEqual(result.administrators, {
    activeAdministrators: 0,
  });

  assert.deepEqual(result.authorization, {
    roles: 0,
    permissions: 0,
  });

  assert.deepEqual(result.news, {
    total: 0,
    draft: 0,
    review: 0,
    published: 0,
    archived: 0,
    categories: 0,
  });

  assert.deepEqual(result.audit, {
    total: 0,
    last24Hours: 0,
    last7Days: 0,
  });
});

test('DS16 sanitizes database failures', async () => {
  const f = createFixture({
    databaseError: new Error('PRIVATE_DATABASE_DETAILS'),
  });

  await assert.rejects(
    f.service.getOverview(USER_ID),
    (error: unknown) => {
      assert.ok(error instanceof ServiceUnavailableException);
      assert.equal(error.getStatus(), 503);
      assert.equal(
        error.message,
        'Dashboard statistics are temporarily unavailable.',
      );
      assert.ok(!error.message.includes('PRIVATE_DATABASE_DETAILS'));
      return true;
    },
  );
});

test('DS17 sanitizes authorization infrastructure failures', async () => {
  const f = createFixture({
    authorizationError: new Error('PRIVATE_AUTH_DETAILS'),
  });

  await assert.rejects(
    f.service.getOverview(USER_ID),
    (error: unknown) => {
      assert.ok(error instanceof ServiceUnavailableException);
      assert.equal(error.getStatus(), 503);
      assert.ok(!error.message.includes('PRIVATE_AUTH_DETAILS'));
      return true;
    },
  );

  assert.equal(f.transactions.length, 0);
});

test('DS18 preserves authorization denial', async () => {
  const denial = new ForbiddenException('Account unavailable.');

  const f = createFixture({
    authorizationError: denial,
  });

  await assert.rejects(
    f.service.getOverview(USER_ID),
    (error: unknown) => error === denial,
  );

  assert.equal(f.transactions.length, 0);
});

test('DS19 rechecks permissions on subsequent requests', async () => {
  const f = createFixture();

  const first = await f.service.getOverview(USER_ID);

  assert.ok(first.users);
  assert.ok(first.audit);

  f.setPermissions(BASE);
  f.calls.length = 0;

  const second = await f.service.getOverview(USER_ID);

  assert.deepEqual(Object.keys(second), ['generatedAt']);
  assert.equal(f.calls.length, 0);

  f.setPermissions(['dashboard.read']);

  await assert.rejects(
    f.service.getOverview(USER_ID),
    ForbiddenException,
  );

  assert.equal(f.getAuthorizationCalls(), 3);
  assert.equal(f.transactions.length, 2);
});

test('DS20 uses repeatable-read transaction configuration', async () => {
  const f = createFixture();

  await f.service.getOverview(USER_ID);

  assert.deepEqual(f.transactions, [
    {
      isolationLevel: 'RepeatableRead',
      maxWait: 5000,
      timeout: 15000,
    },
  ]);
});
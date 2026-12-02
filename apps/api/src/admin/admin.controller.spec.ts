import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ForbiddenException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';

import { AdminController } from './admin.controller.js';

import {
  type AuthorizationService,
  type EffectiveAccess,
} from '../authorization/authorization.service.js';

import {
  ROLE_CATALOG,
  type PermissionCode,
  type RoleName,
} from '../authorization/permission-catalog.js';

const USER_ID =
  '11111111-1111-4111-8111-111111111111';

const OTHER_ID =
  '22222222-2222-4222-8222-222222222222';

type AdminRequest =
  Parameters<AdminController['getAccess']>[0];

function request(
  userId: string = USER_ID,
): AdminRequest {
  return {
    user: {
      userId,
      username: 'test-admin',
    },
  };
}

function effectiveAccess(
  permissions: readonly PermissionCode[] = [
    'admin.access',
    'dashboard.read',
    'news.read',
  ],
  roles: readonly RoleName[] = ['EDITOR'],
  userId: string = USER_ID,
): EffectiveAccess {
  return {
    userId,
    roles,
    permissions,
  };
}

function fixture(
  resolve: (
    userId: string,
  ) => Promise<EffectiveAccess>,
) {
  const calls: string[] = [];

  const authorization = {
    async getEffectiveAccess(userId: string) {
      calls.push(userId);
      return resolve(userId);
    },
  } as unknown as AuthorizationService;

  return {
    controller: new AdminController(authorization),
    calls,
  };
}

function standardFixture() {
  return fixture(async () => effectiveAccess());
}

test('AC01 returns effective administrator access', async () => {
  const { controller, calls } = standardFixture();

  const result = await controller.getAccess(request());

  assert.deepEqual(result, effectiveAccess());
  assert.deepEqual(calls, [USER_ID]);
});

test('AC02 rejects missing authenticated identity', async () => {
  const { controller, calls } = standardFixture();

  await assert.rejects(
    () => controller.getAccess({}),
    UnauthorizedException,
  );

  assert.equal(calls.length, 0);
});

test('AC03 rejects empty user identifiers', async () => {
  const { controller, calls } = standardFixture();

  await assert.rejects(
    () => controller.getAccess(request('')),
    UnauthorizedException,
  );

  assert.equal(calls.length, 0);
});

test('AC04 rejects malformed UUID identifiers', async () => {
  const { controller, calls } = standardFixture();

  await assert.rejects(
    () => controller.getAccess(request('invalid-id')),
    UnauthorizedException,
  );

  assert.equal(calls.length, 0);
});

test('AC05 rejects non-string identifiers', async () => {
  const { controller, calls } = standardFixture();

  const invalid = {
    user: {
      userId: 123,
      username: 'test-admin',
    },
  } as unknown as AdminRequest;

  await assert.rejects(
    () => controller.getAccess(invalid),
    UnauthorizedException,
  );

  assert.equal(calls.length, 0);
});

test('AC06 denies ordinary users', async () => {
  const { controller } = fixture(
    async () => effectiveAccess([], ['USER']),
  );

  await assert.rejects(
    () => controller.getAccess(request()),
    ForbiddenException,
  );
});

test('AC07 does not bypass permission checks for Super Admin', async () => {
  const { controller } = fixture(
    async () => effectiveAccess(
      ['dashboard.read'],
      ['SUPER_ADMIN'],
    ),
  );

  await assert.rejects(
    () => controller.getAccess(request()),
    ForbiddenException,
  );
});

test('AC08 rejects mismatched effective identities', async () => {
  const { controller } = fixture(
    async () => effectiveAccess(
      ['admin.access'],
      ['EDITOR'],
      OTHER_ID,
    ),
  );

  await assert.rejects(
    () => controller.getAccess(request()),
    ForbiddenException,
  );
});

test('AC09 rejects missing effective access', async () => {
  const { controller } = fixture(
    async () => null as unknown as EffectiveAccess,
  );

  await assert.rejects(
    () => controller.getAccess(request()),
    ForbiddenException,
  );
});

test('AC10 rejects non-array permission collections', async () => {
  const { controller } = fixture(async () => ({
    ...effectiveAccess(),
    permissions: 'admin.access' as unknown as
      readonly PermissionCode[],
  }));

  await assert.rejects(
    () => controller.getAccess(request()),
    ForbiddenException,
  );
});

test('AC11 preserves unavailable account denial', async () => {
  const error = new UnauthorizedException(
    'Account is unavailable',
  );

  const { controller } = fixture(async () => {
    throw error;
  });

  await assert.rejects(
    () => controller.getAccess(request()),
    (actual: unknown) => actual === error,
  );
});

test('AC12 preserves invalid configuration denial', async () => {
  const error = new ForbiddenException(
    'Invalid authorization configuration',
  );

  const { controller } = fixture(async () => {
    throw error;
  });

  await assert.rejects(
    () => controller.getAccess(request()),
    (actual: unknown) => actual === error,
  );
});

test('AC13 maps database failure to HTTP 503', async () => {
  const { controller } = fixture(async () => {
    throw new Error('Database unavailable');
  });

  await assert.rejects(
    () => controller.getAccess(request()),
    ServiceUnavailableException,
  );
});

test('AC14 sanitizes internal database errors', async () => {
  const { controller } = fixture(async () => {
    throw new Error('PRIVATE_DATABASE_ERROR');
  });

  await assert.rejects(
    () => controller.getAccess(request()),
    (error: unknown) => {
      assert.ok(
        error instanceof ServiceUnavailableException,
      );

      assert.equal(error.getStatus(), 503);

      assert.equal(
        error.message,
        'Authorization service unavailable',
      );

      assert.ok(
        !JSON.stringify(error.getResponse()).includes(
          'PRIVATE_DATABASE_ERROR',
        ),
      );

      return true;
    },
  );
});

test('AC15 returns immutable response collections', async () => {
  const { controller } = standardFixture();

  const result = await controller.getAccess(request());

  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.roles));
  assert.ok(Object.isFrozen(result.permissions));
});

test('AC16 isolates response from source mutation', async () => {
  const permissions: PermissionCode[] = [
    'admin.access',
    'news.read',
  ];

  const roles: RoleName[] = ['EDITOR'];

  const { controller } = fixture(
    async () => effectiveAccess(permissions, roles),
  );

  const result = await controller.getAccess(request());

  permissions.push('news.update');
  roles.push('USER');

  assert.deepEqual(result.permissions, [
    'admin.access',
    'news.read',
  ]);

  assert.deepEqual(result.roles, ['EDITOR']);
});

test('AC17 detects permission revocation on the next call', async () => {
  let allowed = true;

  const { controller, calls } = fixture(
    async () => effectiveAccess(
      allowed ? ['admin.access'] : [],
    ),
  );

  await controller.getAccess(request());

  allowed = false;

  await assert.rejects(
    () => controller.getAccess(request()),
    ForbiddenException,
  );

  assert.deepEqual(calls, [USER_ID, USER_ID]);
});

test('AC18 preserves the exact effective permission response', async () => {
  const role = ROLE_CATALOG.find(
    (entry) => entry.name === 'SUPER_ADMIN',
  );

  assert.ok(role);
  assert.equal(role.permissions.length, 82);

  const access = effectiveAccess(
    role.permissions,
    ['SUPER_ADMIN'],
  );

  const { controller } = fixture(async () => access);

  const result = await controller.getAccess(request());

  assert.deepEqual(result, access);

  assert.deepEqual(
    Object.keys(result).sort(),
    ['permissions', 'roles', 'userId'],
  );

  assert.equal(result.permissions.length, 82);
});
import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ForbiddenException,
  ServiceUnavailableException,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import type {
  AuthorizationService,
  EffectiveAccess,
} from './authorization.service.js';

import {
  SYSTEM_PERMISSION,
  type PermissionCode,
} from './permission-catalog.js';

import {
  PERMISSIONS_METADATA_KEY,
  RequireAdminAccess,
  RequirePermissions,
  RequireAnyPermission,
} from './permissions.decorator.js';

import { PermissionsGuard } from './permissions.guard.js';

const USER_ID =
  '11111111-1111-4111-8111-111111111111';

const OTHER_ID =
  '22222222-2222-4222-8222-222222222222';

const ADMIN = SYSTEM_PERMISSION.ADMIN_ACCESS;
const DASHBOARD = SYSTEM_PERMISSION.DASHBOARD_READ;
const USERS = SYSTEM_PERMISSION.USERS_READ;
const ROLES = SYSTEM_PERMISSION.ROLES_READ;

function fixture(
  permissions: readonly PermissionCode[] = [ADMIN],
) {
  class Controller {
    handler() {
      return 'protected';
    }
  }

  const request: { user?: unknown } = {
    user: {
      userId: USER_ID,
      username: 'test-admin',
    },
  };

  let contextType = 'http';
  let calls = 0;
  let lastUserId: string | undefined;

  let access: EffectiveAccess = {
    userId: USER_ID,
    roles: [],
    permissions,
  };

  let failure: Error | undefined;

  const authorization = {
    async getEffectiveAccess(userId: string) {
      calls += 1;
      lastUserId = userId;

      if (failure) {
        throw failure;
      }

      return access;
    },
  } as unknown as AuthorizationService;

  const handler = Controller.prototype.handler;

  const context = {
    getType: () => contextType,
    getClass: () => Controller,
    getHandler: () => handler,
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;

  const guard = new PermissionsGuard(
    new Reflector(),
    authorization,
  );

  function classRequirement(
    decorator: ClassDecorator,
  ) {
    decorator(Controller);
  }

  function methodRequirement(
    decorator: MethodDecorator,
  ) {
    const descriptor =
      Object.getOwnPropertyDescriptor(
        Controller.prototype,
        'handler',
      );

    assert.ok(descriptor);

    decorator(
      Controller.prototype,
      'handler',
      descriptor,
    );
  }

  return {
    guard,
    context,
    request,
    Controller,
    handler,
    classRequirement,
    methodRequirement,
    calls: () => calls,
    lastUserId: () => lastUserId,
    setContextType: (value: string) => {
      contextType = value;
    },
    setAccess: (value: EffectiveAccess) => {
      access = value;
    },
    setFailure: (value: Error) => {
      failure = value;
    },
    setPermissions: (
      value: readonly PermissionCode[],
    ) => {
      access = {
        ...access,
        permissions: value,
      };
    },
  };
}

test('PG01 rejects unsupported contexts', async () => {
  const f = fixture();
  f.setContextType('rpc');

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );

  assert.equal(f.calls(), 0);
});

test('PG02 rejects missing authenticated identity', async () => {
  const f = fixture();
  delete f.request.user;

  await assert.rejects(
    f.guard.canActivate(f.context),
    UnauthorizedException,
  );

  assert.equal(f.calls(), 0);
});

test('PG03 rejects empty user identifiers', async () => {
  const f = fixture();

  f.request.user = {
    userId: '',
    username: 'admin',
  };

  await assert.rejects(
    f.guard.canActivate(f.context),
    UnauthorizedException,
  );
});

test('PG04 rejects malformed user identifiers', async () => {
  const f = fixture();

  f.request.user = {
    userId: 'invalid-user-id',
    username: 'admin',
  };

  await assert.rejects(
    f.guard.canActivate(f.context),
    UnauthorizedException,
  );
});

test('PG05 rejects missing usernames', async () => {
  const f = fixture();

  f.request.user = {
    userId: USER_ID,
  };

  await assert.rejects(
    f.guard.canActivate(f.context),
    UnauthorizedException,
  );
});

test('PG06 rejects whitespace usernames', async () => {
  const f = fixture();

  f.request.user = {
    userId: USER_ID,
    username: '   ',
  };

  await assert.rejects(
    f.guard.canActivate(f.context),
    UnauthorizedException,
  );
});

test('PG07 denies missing permission metadata', async () => {
  const f = fixture();

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );

  assert.equal(f.calls(), 0);
});

test('PG08 allows explicit class admin access', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  assert.equal(
    await f.guard.canActivate(f.context),
    true,
  );

  assert.equal(f.calls(), 1);
  assert.equal(f.lastUserId(), USER_ID);
});

test('PG09 allows valid method ALL requirements', async () => {
  const f = fixture([ADMIN, DASHBOARD, USERS]);

  f.methodRequirement(
    RequirePermissions(DASHBOARD, USERS),
  );

  assert.equal(
    await f.guard.canActivate(f.context),
    true,
  );
});

test('PG10 denies incomplete ALL requirements', async () => {
  const f = fixture([ADMIN, DASHBOARD]);

  f.methodRequirement(
    RequirePermissions(DASHBOARD, USERS),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG11 allows matching ANY requirements', async () => {
  const f = fixture([ADMIN, USERS]);

  f.methodRequirement(
    RequireAnyPermission(USERS, ROLES),
  );

  assert.equal(
    await f.guard.canActivate(f.context),
    true,
  );
});

test('PG12 denies unmatched ANY requirements', async () => {
  const f = fixture([ADMIN]);

  f.methodRequirement(
    RequireAnyPermission(USERS, ROLES),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG13 enforces explicit admin access', async () => {
  const f = fixture([DASHBOARD]);

  f.methodRequirement(
    RequirePermissions(DASHBOARD),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG14 enforces both class and method requirements', async () => {
  const f = fixture([ADMIN, DASHBOARD, USERS]);

  f.classRequirement(
    RequirePermissions(DASHBOARD),
  );

  f.methodRequirement(
    RequirePermissions(USERS),
  );

  assert.equal(
    await f.guard.canActivate(f.context),
    true,
  );

  assert.equal(f.calls(), 1);
});

test('PG15 denies missing class permission', async () => {
  const f = fixture([ADMIN, USERS]);

  f.classRequirement(
    RequirePermissions(DASHBOARD),
  );

  f.methodRequirement(
    RequirePermissions(USERS),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG16 denies missing method permission', async () => {
  const f = fixture([ADMIN, DASHBOARD]);

  f.classRequirement(
    RequirePermissions(DASHBOARD),
  );

  f.methodRequirement(
    RequirePermissions(USERS),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG17 evaluates class ANY and method ALL independently', async () => {
  const f = fixture([ADMIN, USERS, DASHBOARD]);

  f.classRequirement(
    RequireAnyPermission(USERS, ROLES),
  );

  f.methodRequirement(
    RequirePermissions(DASHBOARD),
  );

  assert.equal(
    await f.guard.canActivate(f.context),
    true,
  );

  assert.equal(f.calls(), 1);
});

test('PG18 does not merge independent ANY groups', async () => {
  const f = fixture([ADMIN, USERS]);

  f.classRequirement(
    RequireAnyPermission(USERS, ROLES),
  );

  f.methodRequirement(
    RequireAnyPermission(
      DASHBOARD,
      SYSTEM_PERMISSION.AUDIT_READ,
    ),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG19 rejects malformed metadata modes', async () => {
  const f = fixture();

  Reflect.defineMetadata(
    PERMISSIONS_METADATA_KEY,
    { mode: 'INVALID', permissions: [ADMIN] },
    f.handler,
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );

  assert.equal(f.calls(), 0);
});

test('PG20 rejects empty metadata permissions', async () => {
  const f = fixture();

  Reflect.defineMetadata(
    PERMISSIONS_METADATA_KEY,
    { mode: 'ALL', permissions: [] },
    f.handler,
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG21 rejects unknown metadata permissions', async () => {
  const f = fixture();

  Reflect.defineMetadata(
    PERMISSIONS_METADATA_KEY,
    { mode: 'ANY', permissions: [ADMIN, '*'] },
    f.handler,
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG22 rejects sparse metadata permissions', async () => {
  const f = fixture();

  const sparse: PermissionCode[] = [ADMIN];
  sparse.length = 2;

  Reflect.defineMetadata(
    PERMISSIONS_METADATA_KEY,
    { mode: 'ALL', permissions: sparse },
    f.handler,
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );

  assert.equal(f.calls(), 0);
});

test('PG23 rejects null metadata', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  Reflect.defineMetadata(
    PERMISSIONS_METADATA_KEY,
    null,
    f.handler,
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG24 rejects explicitly undefined metadata', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  Reflect.defineMetadata(
    PERMISSIONS_METADATA_KEY,
    undefined,
    f.handler,
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG25 propagates unavailable account denial', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  f.setFailure(
    new UnauthorizedException('Account unavailable'),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    UnauthorizedException,
  );
});

test('PG26 propagates invalid configuration denial', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  f.setFailure(
    new ForbiddenException('Invalid configuration'),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG27 database failures return sanitized 503', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  f.setFailure(
    new Error('Internal database diagnostic'),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    (error: unknown) => {
      assert.ok(
        error instanceof ServiceUnavailableException,
      );

      assert.equal(error.getStatus(), 503);

      assert.equal(
        error.message,
        'Authorization service unavailable',
      );

      return true;
    },
  );
});

test('PG28 denies mismatched effective identity', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  f.setAccess({
    userId: OTHER_ID,
    roles: [],
    permissions: [ADMIN],
  });

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG29 denies Super Admin without explicit permission', async () => {
  const f = fixture();

  f.methodRequirement(
    RequirePermissions(USERS),
  );

  f.setAccess({
    userId: USER_ID,
    roles: ['SUPER_ADMIN'],
    permissions: [ADMIN],
  });

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG30 permission revocation applies on next request', async () => {
  const f = fixture([ADMIN, USERS]);

  f.methodRequirement(
    RequirePermissions(USERS),
  );

  assert.equal(
    await f.guard.canActivate(f.context),
    true,
  );

  f.setPermissions([ADMIN]);

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );

  assert.equal(f.calls(), 2);
});

test('PG31 ignores client-supplied roles and permissions', async () => {
  const f = fixture([]);

  f.request.user = {
    userId: USER_ID,
    username: 'test-admin',
    roles: ['SUPER_ADMIN'],
    permissions: [ADMIN, USERS],
  };

  f.methodRequirement(
    RequirePermissions(USERS),
  );

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});

test('PG32 rejects invalid effective permission codes', async () => {
  const f = fixture();

  f.classRequirement(RequireAdminAccess());

  f.setPermissions([
    ADMIN,
    'unknown.permission' as PermissionCode,
  ]);

  await assert.rejects(
    f.guard.canActivate(f.context),
    ForbiddenException,
  );
});
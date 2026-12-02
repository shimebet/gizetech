import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

import type { PrismaService } from '../prisma/prisma.service.js';

import {
  AuthorizationService,
} from './authorization.service.js';

import {
  ROLE_CATALOG,
  SYSTEM_PERMISSION as P,
  type PermissionCode,
  type RoleName,
} from './permission-catalog.js';

const USER_ID = '00000000-0000-4000-8000-000000000001';

interface MockRole {
  name: string;
  permissions: {
    permission: {
      code: string;
    };
  }[];
}

interface MockUser {
  id: string;
  status: string;
  roles: {
    role: MockRole;
  }[];
}

function role(
  name: string,
  codes: readonly string[],
): MockRole {
  return {
    name,
    permissions: codes.map((code) => ({
      permission: { code },
    })),
  };
}

function catalogRole(name: RoleName): MockRole {
  const definition = ROLE_CATALOG.find(
    (item) => item.name === name,
  );

  assert.ok(definition);

  return role(name, definition.permissions);
}

function user(
  roles: MockRole[] = [],
  status = 'ACTIVE',
): MockUser {
  return {
    id: USER_ID,
    status,
    roles: roles.map((item) => ({
      role: item,
    })),
  };
}

function fixture(initial: MockUser | null = user()) {
  let current = initial;
  let calls = 0;
  let failure: Error | undefined;
  let lastQuery: unknown;

  const prisma = {
    user: {
      async findUnique(query: unknown) {
        calls += 1;
        lastQuery = query;

        if (failure) {
          throw failure;
        }

        return current;
      },
    },
  } as unknown as PrismaService;

  return {
    service: new AuthorizationService(prisma),

    setUser(value: MockUser | null) {
      current = value;
    },

    setFailure(value: Error) {
      failure = value;
    },

    calls() {
      return calls;
    },

    lastQuery() {
      return lastQuery;
    },
  };
}

const invalidPermission =
  'unknown.permission' as PermissionCode;

// Identity and account validation

test('AS01 rejects an empty user identifier', async () => {
  const f = fixture();

  await assert.rejects(
    f.service.getEffectiveAccess(''),
    UnauthorizedException,
  );

  assert.equal(f.calls(), 0);
});

test('AS02 rejects whitespace-only identifiers', async () => {
  const f = fixture();

  await assert.rejects(
    f.service.getEffectiveAccess('   '),
    UnauthorizedException,
  );

  assert.equal(f.calls(), 0);
});

test('AS03 rejects oversized identifiers', async () => {
  const f = fixture();

  await assert.rejects(
    f.service.getEffectiveAccess('a'.repeat(37)),
    UnauthorizedException,
  );

  assert.equal(f.calls(), 0);
});

test('AS04 rejects non-string identifiers', async () => {
  const f = fixture();

  await assert.rejects(
    f.service.getEffectiveAccess(
      null as unknown as string,
    ),
    UnauthorizedException,
  );

  assert.equal(f.calls(), 0);
});

test('AS05 rejects missing accounts', async () => {
  const f = fixture(null);

  await assert.rejects(
    f.service.getEffectiveAccess(USER_ID),
    UnauthorizedException,
  );
});

test('AS06 rejects inactive accounts', async () => {
  const f = fixture(
    user([catalogRole('SUPER_ADMIN')], 'INACTIVE'),
  );

  await assert.rejects(
    f.service.getEffectiveAccess(USER_ID),
    UnauthorizedException,
  );
});

test('AS07 rejects suspended accounts', async () => {
  const f = fixture(
    user([catalogRole('SUPER_ADMIN')], 'SUSPENDED'),
  );

  await assert.rejects(
    f.service.getEffectiveAccess(USER_ID),
    UnauthorizedException,
  );
});

// Role and permission resolution

test('AS08 unassigned users have no privileges', async () => {
  const f = fixture(user());

  const access =
    await f.service.getEffectiveAccess(USER_ID);

  assert.deepEqual(access, {
    userId: USER_ID,
    roles: [],
    permissions: [],
  });

  assert.equal(f.calls(), 1);
});

test('AS09 USER role grants no admin permissions', async () => {
  const f = fixture(
    user([catalogRole('USER')]),
  );

  const access =
    await f.service.getEffectiveAccess(USER_ID);

  assert.deepEqual(access.roles, ['USER']);
  assert.deepEqual(access.permissions, []);

  assert.equal(
    await f.service.canAccessAdmin(USER_ID),
    false,
  );
});

test('AS10 resolves exact Editor permissions', async () => {
  const definition = ROLE_CATALOG.find(
    (item) => item.name === 'EDITOR',
  );

  assert.ok(definition);

  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  const access =
    await f.service.getEffectiveAccess(USER_ID);

  assert.deepEqual(access.roles, ['EDITOR']);

  assert.deepEqual(
    access.permissions,
    [...definition.permissions].sort(),
  );

  assert.equal(access.permissions.length, 28);
});

test('AS11 resolves exact Super Admin permissions', async () => {
  const f = fixture(
    user([catalogRole('SUPER_ADMIN')]),
  );

  const access =
    await f.service.getEffectiveAccess(USER_ID);

  assert.equal(access.permissions.length, 82);
  assert.ok(access.permissions.includes(P.ROLES_ASSIGN));
});

test('AS12 merges multiple roles without duplicate permissions', async () => {
  const editor = catalogRole('EDITOR');
  const moderator = catalogRole('MODERATOR');

  const f = fixture(
    user([moderator, editor]),
  );

  const access =
    await f.service.getEffectiveAccess(USER_ID);

  const expected = [
    ...new Set([
      ...editor.permissions.map(
        (item) => item.permission.code,
      ),
      ...moderator.permissions.map(
        (item) => item.permission.code,
      ),
    ]),
  ].sort();

  assert.deepEqual(
    access.roles,
    ['EDITOR', 'MODERATOR'],
  );

  assert.deepEqual(access.permissions, expected);
});

test('AS13 deduplicates repeated role assignments', async () => {
  const f = fixture(
    user([
      catalogRole('EDITOR'),
      catalogRole('EDITOR'),
    ]),
  );

  const access =
    await f.service.getEffectiveAccess(USER_ID);

  assert.deepEqual(access.roles, ['EDITOR']);
  assert.equal(access.permissions.length, 28);
});

test('AS14 rejects unknown database roles', async () => {
  const f = fixture(
    user([
      role('UNKNOWN_ADMIN', [P.ADMIN_ACCESS]),
    ]),
  );

  await assert.rejects(
    f.service.getEffectiveAccess(USER_ID),
    ForbiddenException,
  );
});

test('AS15 rejects unknown database permission codes', async () => {
  const f = fixture(
    user([
      role('EDITOR', [
        P.ADMIN_ACCESS,
        'unknown.permission',
      ]),
    ]),
  );

  await assert.rejects(
    f.service.getEffectiveAccess(USER_ID),
    ForbiddenException,
  );
});

// Single permission checks

test('AS16 grants an explicitly assigned permission', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasPermission(
      USER_ID,
      'news.create',
    ),
    true,
  );
});

test('AS17 denies an unassigned permission', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasPermission(
      USER_ID,
      'news.publish',
    ),
    false,
  );
});

test('AS18 denies unknown permissions before querying', async () => {
  const f = fixture();

  assert.equal(
    await f.service.hasPermission(
      USER_ID,
      invalidPermission,
    ),
    false,
  );

  assert.equal(f.calls(), 0);
});

test('AS19 admin access requires explicit permission', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.canAccessAdmin(USER_ID),
    true,
  );

  f.setUser(
    user([role('SUPER_ADMIN', [])]),
  );

  assert.equal(
    await f.service.canAccessAdmin(USER_ID),
    false,
  );
});

// ALL permission checks

test('AS20 ALL grants when every permission exists', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasAllPermissions(
      USER_ID,
      ['news.read', 'news.create', 'news.update'],
    ),
    true,
  );

  assert.equal(f.calls(), 1);
});

test('AS21 ALL denies when one permission is missing', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasAllPermissions(
      USER_ID,
      ['news.read', 'news.publish'],
    ),
    false,
  );
});

test('AS22 ALL denies an empty requirement', async () => {
  const f = fixture();

  assert.equal(
    await f.service.hasAllPermissions(USER_ID, []),
    false,
  );

  assert.equal(f.calls(), 0);
});

test('AS23 ALL rejects invalid permission requirements', async () => {
  const f = fixture();

  assert.equal(
    await f.service.hasAllPermissions(
      USER_ID,
      ['news.read', invalidPermission],
    ),
    false,
  );

  assert.equal(f.calls(), 0);
});

// ANY permission checks

test('AS24 ANY grants when one permission exists', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasAnyPermission(
      USER_ID,
      ['news.publish', 'news.create'],
    ),
    true,
  );

  assert.equal(f.calls(), 1);
});

test('AS25 ANY denies when all permissions are missing', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasAnyPermission(
      USER_ID,
      ['news.publish', 'news.delete'],
    ),
    false,
  );
});

test('AS26 ANY denies an empty requirement', async () => {
  const f = fixture();

  assert.equal(
    await f.service.hasAnyPermission(USER_ID, []),
    false,
  );

  assert.equal(f.calls(), 0);
});

test('AS27 ANY rejects mixed valid and invalid requirements', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasAnyPermission(
      USER_ID,
      ['news.create', invalidPermission],
    ),
    false,
  );

  assert.equal(f.calls(), 0);
});

// Security and immutability

test('AS28 rejects known permissions outside the role allowlist', async () => {
  const f = fixture(
    user([
      role('EDITOR', [
        'news.read',
        P.ROLES_ASSIGN,
      ]),
    ]),
  );

  await assert.rejects(
    f.service.getEffectiveAccess(USER_ID),
    ForbiddenException,
  );
});

test('AS29 rejects corrupted mappings even with a valid role', async () => {
  const f = fixture(
    user([
      catalogRole('EDITOR'),
      role('MODERATOR', ['news.publish']),
    ]),
  );

  await assert.rejects(
    f.service.hasPermission(USER_ID, 'news.read'),
    ForbiddenException,
  );
});

test('AS30 permission revocation is visible on the next check', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  assert.equal(
    await f.service.hasPermission(
      USER_ID,
      'news.create',
    ),
    true,
  );

  f.setUser(
    user([role('EDITOR', ['news.read'])]),
  );

  assert.equal(
    await f.service.hasPermission(
      USER_ID,
      'news.create',
    ),
    false,
  );

  f.setUser(user());

  assert.equal(
    await f.service.canAccessAdmin(USER_ID),
    false,
  );

  assert.equal(f.calls(), 3);
});

test('AS31 effective access results are immutable', async () => {
  const f = fixture(
    user([catalogRole('EDITOR')]),
  );

  const access =
    await f.service.getEffectiveAccess(USER_ID);

  assert.ok(Object.isFrozen(access));
  assert.ok(Object.isFrozen(access.roles));
  assert.ok(Object.isFrozen(access.permissions));

  assert.equal(
    Reflect.set(access, 'userId', 'another-user'),
    false,
  );

  assert.equal(
    Reflect.set(access.roles, '0', 'SUPER_ADMIN'),
    false,
  );

  assert.equal(
    Reflect.set(
      access.permissions,
      '0',
      P.ROLES_ASSIGN,
    ),
    false,
  );
});

test('AS32 database failures never produce successful access', async () => {
  const f = fixture(
    user([catalogRole('SUPER_ADMIN')]),
  );

  const failure = new Error('Database unavailable');

  f.setFailure(failure);

  await assert.rejects(
    f.service.canAccessAdmin(USER_ID),
    (error: unknown) => error === failure,
  );

  assert.equal(f.calls(), 1);
});
import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  PERMISSIONS_METADATA_KEY,
  RequirePermissions,
  RequireAnyPermission,
  RequireAdminAccess,
  createPermissionRequirement,
  type PermissionMode,
} from './permissions.decorator.js';

import {
  SYSTEM_PERMISSION as P,
  type PermissionCode,
} from './permission-catalog.js';

const invalid =
  'unknown.permission' as PermissionCode;

test('PD01 metadata key is namespaced', () => {
  assert.equal(
    PERMISSIONS_METADATA_KEY,
    'gize-tech:authorization:permissions',
  );
});

test('PD02 ALL requirement preserves permissions', () => {
  const result = createPermissionRequirement(
    'ALL',
    ['news.read', 'news.create'],
  );

  assert.deepEqual(result, {
    mode: 'ALL',
    permissions: ['news.read', 'news.create'],
  });
});

test('PD03 ANY requirement preserves permissions', () => {
  const result = createPermissionRequirement(
    'ANY',
    ['news.read', 'news.review'],
  );

  assert.deepEqual(result, {
    mode: 'ANY',
    permissions: ['news.read', 'news.review'],
  });
});

test('PD04 rejects invalid requirement modes', () => {
  assert.throws(
    () => createPermissionRequirement(
      'INVALID' as PermissionMode,
      ['news.read'],
    ),
    TypeError,
  );
});

test('PD05 rejects empty ALL requirements', () => {
  assert.throws(
    () => RequirePermissions(),
    TypeError,
  );
});

test('PD06 rejects empty ANY requirements', () => {
  assert.throws(
    () => RequireAnyPermission(),
    TypeError,
  );
});

test('PD07 rejects unknown permission codes', () => {
  assert.throws(
    () => RequirePermissions(invalid),
    TypeError,
  );
});

test('PD08 rejects mixed valid and invalid codes', () => {
  assert.throws(
    () => RequireAnyPermission(
      'news.read',
      invalid,
    ),
    TypeError,
  );
});

test('PD09 rejects wildcard permissions', () => {
  assert.throws(
    () => RequirePermissions(
      'news.*' as PermissionCode,
    ),
    TypeError,
  );
});

test('PD10 rejects non-array permission input', () => {
  assert.throws(
    () => createPermissionRequirement(
      'ALL',
      null as unknown as PermissionCode[],
    ),
    TypeError,
  );
});

test('PD11 rejects sparse permission arrays', () => {
  const sparse: PermissionCode[] = [];
  sparse.length = 2;

  sparse[0] = 'news.read';

  assert.throws(
    () => createPermissionRequirement(
      'ALL',
      sparse,
    ),
    TypeError,
  );
});

test('PD12 rejects non-string permission values', () => {
  assert.throws(
    () => RequirePermissions(
      123 as unknown as PermissionCode,
    ),
    TypeError,
  );
});

test('PD13 deduplicates permission requirements', () => {
  const result = createPermissionRequirement(
    'ALL',
    [
      'news.read',
      'news.read',
      'news.create',
    ],
  );

  assert.deepEqual(
    result.permissions,
    ['news.read', 'news.create'],
  );
});

test('PD14 requirement object is immutable', () => {
  const result = createPermissionRequirement(
    'ALL',
    ['news.read'],
  );

  assert.ok(Object.isFrozen(result));

  assert.equal(
    Reflect.set(result, 'mode', 'ANY'),
    false,
  );
});

test('PD15 permission collection is immutable', () => {
  const result = createPermissionRequirement(
    'ALL',
    ['news.read'],
  );

  assert.ok(Object.isFrozen(result.permissions));

  assert.equal(
    Reflect.set(
      result.permissions,
      '0',
      P.ROLES_ASSIGN,
    ),
    false,
  );
});

test('PD16 requirement is isolated from caller mutation', () => {
  const input: PermissionCode[] = ['news.read'];

  const result = createPermissionRequirement(
    'ALL',
    input,
  );

  input[0] = P.ROLES_ASSIGN;

  assert.deepEqual(
    result.permissions,
    ['news.read'],
  );
});

test('PD17 class decorator stores admin metadata', () => {
  @RequireAdminAccess()
  class AdminController {}

  assert.deepEqual(
    Reflect.getOwnMetadata(
      PERMISSIONS_METADATA_KEY,
      AdminController,
    ),
    {
      mode: 'ALL',
      permissions: [P.ADMIN_ACCESS],
    },
  );
});

test('PD18 method decorator stores ALL metadata', () => {
  class NewsController {
    @RequirePermissions(
      P.ADMIN_ACCESS,
      'news.create',
    )
    create() {
      return true;
    }
  }

  assert.deepEqual(
    Reflect.getOwnMetadata(
      PERMISSIONS_METADATA_KEY,
      NewsController.prototype.create,
    ),
    {
      mode: 'ALL',
      permissions: [
        P.ADMIN_ACCESS,
        'news.create',
      ],
    },
  );
});

test('PD19 class and method metadata remain independent', () => {
  @RequireAdminAccess()
  class NewsController {
    @RequireAnyPermission(
      'news.read',
      'news.review',
    )
    read() {
      return true;
    }

    publicMethod() {
      return true;
    }
  }

  assert.deepEqual(
    Reflect.getOwnMetadata(
      PERMISSIONS_METADATA_KEY,
      NewsController,
    ),
    {
      mode: 'ALL',
      permissions: [P.ADMIN_ACCESS],
    },
  );

  assert.deepEqual(
    Reflect.getOwnMetadata(
      PERMISSIONS_METADATA_KEY,
      NewsController.prototype.read,
    ),
    {
      mode: 'ANY',
      permissions: [
        'news.read',
        'news.review',
      ],
    },
  );

  assert.equal(
    Reflect.getOwnMetadata(
      PERMISSIONS_METADATA_KEY,
      NewsController.prototype.publicMethod,
    ),
    undefined,
  );
});

test('PD20 rejects stacked permission decorators', () => {
  assert.throws(() => {
    @RequireAdminAccess()
    @RequireAnyPermission('news.read')
    class InvalidController {}

    return InvalidController;
  }, TypeError);

  assert.throws(() => {
    class InvalidController {
      @RequirePermissions('news.read')
      @RequireAnyPermission('news.create')
      read() {
        return true;
      }
    }

    return InvalidController;
  }, TypeError);
});
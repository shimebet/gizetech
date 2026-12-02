import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier.startsWith('.') &&
      context.parentURL?.startsWith('file:')
    ) {
      const candidate = new URL(
        `${specifier}.ts`,
        context.parentURL,
      );

      if (existsSync(fileURLToPath(candidate))) {
        return nextResolve(candidate.href, context);
      }
    }

    return nextResolve(specifier, context);
  },
});

let validateDashboardOverview;
let ApiRequestError;
let ADMIN_PERMISSIONS;

try {
  ({
    validateDashboardOverview,
  } = await import('../src/admin/dashboard.validation.ts'));

  ({
    ApiRequestError,
  } = await import('../src/auth/authenticated-api.ts'));

  ({
    ADMIN_PERMISSIONS,
  } = await import('../src/admin/admin-access.types.ts'));
} finally {
  hooks.deregister();
}

const validate = validateDashboardOverview;

const generatedAt = '2026-12-02T09:52:08.723Z';

const base = Object.freeze([
  'admin.access',
  'dashboard.read',
]);

const editor = Object.freeze([
  ...base,
  'news.read',
]);

const all = Object.freeze([
  ...ADMIN_PERMISSIONS,
]);

function full() {
  return {
    generatedAt,
    users: {
      total: 10,
      active: 8,
      inactive: 1,
      suspended: 1,
    },
    administrators: {
      activeAdministrators: 2,
    },
    authorization: {
      roles: 6,
      permissions: 82,
    },
    news: {
      total: 10,
      draft: 2,
      review: 1,
      published: 6,
      archived: 1,
      categories: 3,
    },
    audit: {
      total: 20,
      last24Hours: 2,
      last7Days: 8,
    },
  };
}

function reject(value, permissions = all, status = 0) {
  assert.throws(
    () => validate(value, permissions),
    (error) => {
      assert.ok(error instanceof ApiRequestError);
      assert.equal(error.status, status);
      return true;
    },
  );
}

test('DV01 - complete Super Admin response', () => {
  assert.equal(all.length, 82);
  assert.deepEqual(validate(full(), all), full());
});

test('DV02 - Editor receives only news statistics', () => {
  const input = {
    generatedAt,
    news: full().news,
  };

  assert.deepEqual(validate(input, editor), input);
});

test('DV03 - missing optional sections remain absent', () => {
  const result = validate({ generatedAt }, all);

  assert.deepEqual(result, { generatedAt });
  assert.equal(Object.hasOwn(result, 'users'), false);
});

test('DV04 - base dashboard permissions are sufficient', () => {
  assert.deepEqual(
    validate({ generatedAt }, base),
    { generatedAt },
  );
});

test('DV05 - roles-only authorization statistics', () => {
  const input = {
    generatedAt,
    authorization: { roles: 6 },
  };

  assert.deepEqual(
    validate(input, [...base, 'roles.read']),
    input,
  );
});

test('DV06 - permissions-only authorization statistics', () => {
  const input = {
    generatedAt,
    authorization: { permissions: 82 },
  };

  assert.deepEqual(
    validate(input, [...base, 'permissions.read']),
    input,
  );
});

test('DV07 - legitimate zero statistics are preserved', () => {
  const input = full();

  for (const section of Object.values(input)) {
    if (typeof section === 'object') {
      for (const key of Object.keys(section)) {
        section[key] = 0;
      }
    }
  }

  assert.deepEqual(validate(input, all), input);
});

test('DV08 - all returned objects are immutable', () => {
  const result = validate(full(), all);

  assert.ok(Object.isFrozen(result));

  for (const section of Object.values(result)) {
    if (typeof section === 'object') {
      assert.ok(Object.isFrozen(section));
    }
  }

  assert.throws(() => {
    result.users.total = 99;
  }, TypeError);
});

test('DV09 - result does not retain input references', () => {
  const input = full();
  const result = validate(input, all);

  input.users.total = 99;
  input.news.published = 99;
  input.audit.total = 99;

  assert.deepEqual(result, full());
});

test('DV10 - input is not modified or frozen', () => {
  const input = full();
  const before = structuredClone(input);

  validate(input, all);

  assert.deepEqual(input, before);
  assert.equal(Object.isFrozen(input), false);
  assert.equal(Object.isFrozen(input.users), false);
});

test('DV11 - malformed root objects rejected', () => {
  for (const value of [
    null,
    undefined,
    [],
    'dashboard',
    123,
    true,
    new Date(),
    new Map(),
  ]) {
    reject(value);
  }
});

test('DV12 - unknown top-level fields rejected', () => {
  reject({
    ...full(),
    secret: 'unexpected',
  });
});

test('DV13 - missing timestamp rejected', () => {
  reject({});
});

test('DV14 - malformed timestamps rejected', () => {
  for (const value of [
    null,
    123,
    '',
    '2026-12-02',
    '2026-12-02T09:52:08Z',
    '2026-12-02T12:52:08.723+03:00',
    '2026-02-30T09:52:08.723Z',
    '2026-13-02T09:52:08.723Z',
    '2026-12-02T25:52:08.723Z',
    '2026-12-02T09:52:60.723Z',
  ]) {
    reject({ generatedAt: value });
  }
});

test('DV15 - valid leap-year timestamp accepted', () => {
  const value = '2028-02-29T00:00:00.000Z';

  assert.equal(
    validate({ generatedAt: value }, all).generatedAt,
    value,
  );
});

test('DV16 - malformed permission collections rejected', () => {
  for (const permissions of [
    null,
    undefined,
    'admin.access',
    {},
    new Set(base),
  ]) {
    assert.throws(
      () => validate({ generatedAt }, permissions),
      (error) => error instanceof ApiRequestError &&
        error.status === 403,
    );
  }
});

test('DV17 - missing administrator access rejected', () => {
  reject({ generatedAt }, ['dashboard.read'], 403);
});

test('DV18 - missing dashboard permission rejected', () => {
  reject({ generatedAt }, ['admin.access'], 403);
});

test('DV19 - duplicate permissions rejected', () => {
  reject(
    { generatedAt },
    [...base, 'dashboard.read'],
    403,
  );
});

test('DV20 - unknown permissions rejected', () => {
  reject(
    { generatedAt },
    [...base, 'unknown.permission'],
    403,
  );
});

test('DV21 - sparse permission arrays rejected', () => {
  const permissions = [...base];
  permissions.length = 3;

  reject({ generatedAt }, permissions, 403);
});

test('DV22 - unauthorized user statistics rejected', () => {
  reject(
    { generatedAt, users: full().users },
    editor,
    403,
  );
});

test('DV23 - administrator count requires both permissions', () => {
  const input = {
    generatedAt,
    administrators: full().administrators,
  };

  reject(input, [...base, 'users.read'], 403);
  reject(input, [...base, 'roles.read'], 403);
  reject(input, base, 403);

  assert.deepEqual(
    validate(input, [...base, 'users.read', 'roles.read']),
    input,
  );
});

test('DV24 - unauthorized authorization statistics rejected', () => {
  reject(
    { generatedAt, authorization: full().authorization },
    editor,
    403,
  );
});

test('DV25 - roles permission cannot expose permission counts', () => {
  reject(
    { generatedAt, authorization: full().authorization },
    [...base, 'roles.read'],
    403,
  );
});

test('DV26 - permissions permission cannot expose role counts', () => {
  reject(
    { generatedAt, authorization: full().authorization },
    [...base, 'permissions.read'],
    403,
  );
});

test('DV27 - unauthorized news statistics rejected', () => {
  reject(
    { generatedAt, news: full().news },
    base,
    403,
  );
});

test('DV28 - unauthorized audit statistics rejected', () => {
  reject(
    { generatedAt, audit: full().audit },
    editor,
    403,
  );
});

test('DV29 - malformed statistics sections rejected', () => {
  for (const key of [
    'users',
    'administrators',
    'authorization',
    'news',
    'audit',
  ]) {
    for (const value of [
      null,
      undefined,
      [],
      true,
      123,
      'invalid',
      new Date(),
    ]) {
      reject({
        ...full(),
        [key]: value,
      });
    }
  }
});

test('DV30 - unknown nested fields rejected', () => {
  for (const key of [
    'users',
    'administrators',
    'authorization',
    'news',
    'audit',
  ]) {
    const input = full();
    input[key].unexpected = 1;
    reject(input);
  }
});

test('DV31 - missing required numerical fields rejected', () => {
  for (const section of [
    'users',
    'administrators',
    'news',
    'audit',
  ]) {
    for (const key of Object.keys(full()[section])) {
      const input = full();
      delete input[section][key];
      reject(input);
    }
  }
});

test('DV32 - empty authorization statistics rejected', () => {
  reject({
    generatedAt,
    authorization: {},
  });
});

test('DV33 - invalid numerical values rejected in every field', () => {
  const invalid = [
    -1,
    0.5,
    NaN,
    Infinity,
    -Infinity,
    Number.MAX_SAFE_INTEGER + 1,
    '10',
    null,
    undefined,
    true,
    {},
    [],
  ];

  for (const section of [
    'users',
    'administrators',
    'authorization',
    'news',
    'audit',
  ]) {
    for (const key of Object.keys(full()[section])) {
      for (const value of invalid) {
        const input = full();
        input[section][key] = value;
        reject(input);
      }
    }
  }
});

test('DV34 - inconsistent user totals rejected', () => {
  const input = full();
  input.users.total = 11;
  reject(input);
});

test('DV35 - inconsistent news totals rejected', () => {
  const input = full();
  input.news.total = 11;
  reject(input);
});

test('DV36 - administrators cannot exceed active users', () => {
  const input = full();
  input.administrators.activeAdministrators = 9;
  reject(input);
});

test('DV37 - daily audit count cannot exceed weekly count', () => {
  const input = full();
  input.audit.last24Hours = 9;
  reject(input);
});

test('DV38 - weekly audit count cannot exceed total', () => {
  const input = full();
  input.audit.last7Days = 21;
  reject(input);
});

test('DV39 - maximum safe integer is accepted', () => {
  const input = {
    generatedAt,
    users: {
      total: Number.MAX_SAFE_INTEGER,
      active: Number.MAX_SAFE_INTEGER,
      inactive: 0,
      suspended: 0,
    },
  };

  assert.deepEqual(validate(input, all), input);
});

test('DV40 - user total overflow rejected', () => {
  reject({
    generatedAt,
    users: {
      total: Number.MAX_SAFE_INTEGER,
      active: Number.MAX_SAFE_INTEGER,
      inactive: 1,
      suspended: 0,
    },
  });
});

test('DV41 - news total overflow rejected', () => {
  reject({
    generatedAt,
    news: {
      total: Number.MAX_SAFE_INTEGER,
      draft: Number.MAX_SAFE_INTEGER,
      review: 1,
      published: 0,
      archived: 0,
      categories: 1,
    },
  });
});

test('DV42 - independent requests remain isolated', () => {
  const first = validate(full(), all);

  const second = validate({
    generatedAt,
    news: full().news,
  }, editor);

  assert.ok(first.users);
  assert.equal(Object.hasOwn(second, 'users'), false);
  assert.equal(Object.hasOwn(second, 'audit'), false);
  assert.notEqual(first.news, second.news);
});

test('DV43 - permission changes are checked on each call', () => {
  const input = full();

  assert.ok(validate(input, all).users);
  reject(input, editor, 403);
});

test('DV44 - null-prototype JSON-like records accepted', () => {
  const input = Object.assign(
    Object.create(null),
    { generatedAt },
  );

  assert.deepEqual(
    validate(input, base),
    { generatedAt },
  );
});

test('DV45 - custom prototype records rejected', () => {
  const input = Object.create({ generatedAt });

  reject(input);
});

test('DV46 - prototype pollution field rejected', () => {
  const input = JSON.parse(
    '{"generatedAt":"2026-12-02T09:52:08.723Z","__proto__":{"polluted":true}}',
  );

  reject(input);

  assert.equal(Object.prototype.polluted, undefined);
});

test('DV47 - validation errors do not expose response content', () => {
  assert.throws(
    () => validate({
      generatedAt,
      secret: 'private-value',
    }, all),
    (error) => {
      assert.equal(error.status, 0);
      assert.equal(
        error.message,
        'Invalid dashboard statistics response.',
      );
      assert.equal(
        error.message.includes('private-value'),
        false,
      );
      return true;
    },
  );
});

test('DV48 - access denial errors are sanitized', () => {
  assert.throws(
    () => validate(full(), editor),
    (error) => {
      assert.equal(error.status, 403);
      assert.equal(
        error.message,
        'Dashboard access denied.',
      );
      return true;
    },
  );
});
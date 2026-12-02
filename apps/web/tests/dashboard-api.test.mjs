import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const modules = new Map();

async function loadModule(url) {
  if (modules.has(url.href)) {
    return modules.get(url.href);
  }

  let source = await readFile(url, 'utf8');

  source = stripTypeScriptTypes(source, {
    mode: 'strip',
  });

  const imports = [
    ...source.matchAll(
      /from\s+(['"])(\.[^'"]+)\1/g,
    ),
  ];

  for (const match of imports) {
    const specifier = match[2];

    const dependency = new URL(
      specifier.endsWith('.ts')
        ? specifier
        : `${specifier}.ts`,
      url,
    );

    const resolved = await loadModule(dependency);

    source = source.replaceAll(
      match[0],
      `from '${resolved}'`,
    );
  }

  const encoded =
    'data:text/javascript;base64,' +
    Buffer.from(source).toString('base64');

  modules.set(url.href, encoded);

  return encoded;
}

const apiModule = await loadModule(
  new URL('../src/admin/dashboard.api.ts', import.meta.url),
);

const { createDashboardApi } = await import(apiModule);

const typesModule = await loadModule(
  new URL('../src/admin/admin-access.types.ts', import.meta.url),
);

const { ADMIN_PERMISSIONS } = await import(typesModule);

const userId = '11111111-1111-4111-8111-111111111111';
const otherId = '22222222-2222-4222-8222-222222222222';

const generatedAt = '2026-12-02T09:52:08.723Z';

const basePermissions = [
  'admin.access',
  'dashboard.read',
];

function access(
  permissions = ADMIN_PERMISSIONS,
  id = userId,
) {
  return {
    userId: id,
    roles: ['SUPER_ADMIN'],
    permissions: [...permissions],
  };
}

function fullOverview() {
  return {
    generatedAt,
    users: {
      total: 10,
      active: 10,
      inactive: 0,
      suspended: 0,
    },
    administrators: {
      activeAdministrators: 1,
    },
    authorization: {
      roles: 6,
      permissions: 82,
    },
    news: {
      total: 0,
      draft: 0,
      review: 0,
      published: 0,
      archived: 0,
      categories: 0,
    },
    audit: {
      total: 2,
      last24Hours: 2,
      last7Days: 2,
    },
  };
}

function json(value, status = 200) {
  return new Response(
    JSON.stringify(value),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );
}

function setup(
  t,
  handler = async () => json(fullOverview()),
  tokenProvider = async () => 'test-access-token',
) {
  const previousFetch = globalThis.fetch;

  const previousWindow =
    Object.getOwnPropertyDescriptor(
      globalThis,
      'window',
    );

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: {
        origin: 'http://localhost:5173',
      },
    },
  });

  const calls = [];
  const tokenCalls = [];
  const invalidations = [];

  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return handler(url, options);
  };

  t.after(() => {
    globalThis.fetch = previousFetch;

    if (previousWindow) {
      Object.defineProperty(
        globalThis,
        'window',
        previousWindow,
      );
    } else {
      delete globalThis.window;
    }
  });

  const api = createDashboardApi(
    async (rejectedToken) => {
      tokenCalls.push(rejectedToken);
      return tokenProvider(rejectedToken);
    },
    (token) => {
      invalidations.push(token);
    },
  );

  return {
    api,
    calls,
    tokenCalls,
    invalidations,
  };
}

function status(expected) {
  return (error) => {
    assert.equal(error.status, expected);
    return true;
  };
}

test('DA01 - full dashboard response', async (t) => {
  const { api } = setup(t);

  assert.deepEqual(
    await api(userId, access()),
    fullOverview(),
  );
});

test('DA02 - correct protected endpoint', async (t) => {
  const { api, calls } = setup(t);

  await api(userId, access());

  assert.equal(calls.length, 1);
  assert.equal(
    calls[0].url,
    '/api/v1/admin/dashboard',
  );
});

test('DA03 - read-only GET request', async (t) => {
  const { api, calls } = setup(t);

  await api(userId, access());

  assert.equal(calls[0].options.method, 'GET');
  assert.equal(calls[0].options.body, undefined);
});

test('DA04 - bearer authentication', async (t) => {
  const { api, calls } = setup(t);

  await api(userId, access());

  assert.equal(
    new Headers(calls[0].options.headers)
      .get('Authorization'),
    'Bearer test-access-token',
  );
});

test('DA05 - JSON response requested', async (t) => {
  const { api, calls } = setup(t);

  await api(userId, access());

  assert.equal(
    new Headers(calls[0].options.headers)
      .get('Accept'),
    'application/json',
  );
});

test('DA06 - cache disabled', async (t) => {
  const { api, calls } = setup(t);

  await api(userId, access());

  assert.equal(calls[0].options.cache, 'no-store');
});

test('DA07 - redirects disabled', async (t) => {
  const { api, calls } = setup(t);

  await api(userId, access());

  assert.equal(calls[0].options.redirect, 'error');
});

test('DA08 - invalid identity rejected', async (t) => {
  const { api, calls, tokenCalls } = setup(t);

  for (const id of ['', null, undefined, 'invalid']) {
    await assert.rejects(
      api(id, access()),
      status(401),
    );
  }

  assert.equal(calls.length, 0);
  assert.equal(tokenCalls.length, 0);
});

test('DA09 - mismatched identity rejected', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(userId, access(ADMIN_PERMISSIONS, otherId)),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA10 - missing access rejected', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(userId, null),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA11 - admin permission required', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(userId, access(['dashboard.read'])),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA12 - dashboard permission required', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(userId, access(['admin.access'])),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA13 - role name cannot bypass permissions', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(userId, access([])),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA14 - unknown permissions rejected', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(
      userId,
      access([...basePermissions, 'unknown.permission']),
    ),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA15 - duplicate permissions rejected', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(
      userId,
      access([...basePermissions, 'admin.access']),
    ),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA16 - malformed permission collection', async (t) => {
  const { api, calls } = setup(t);

  await assert.rejects(
    api(userId, {
      userId,
      roles: ['SUPER_ADMIN'],
      permissions: 'admin.access',
    }),
    status(403),
  );

  assert.equal(calls.length, 0);
});

test('DA17 - limited dashboard response', async (t) => {
  const response = {
    generatedAt,
    news: fullOverview().news,
  };

  const { api } = setup(t, async () => json(response));

  const result = await api(
    userId,
    access([...basePermissions, 'news.read']),
  );

  assert.deepEqual(result, response);
  assert.equal(Object.hasOwn(result, 'users'), false);
  assert.equal(Object.hasOwn(result, 'audit'), false);
});

test('DA18 - unauthorized statistics rejected', async (t) => {
  const { api } = setup(t);

  await assert.rejects(
    api(userId, access([...basePermissions, 'news.read'])),
    status(403),
  );
});

test('DA19 - malformed statistics rejected', async (t) => {
  const { api } = setup(
    t,
    async () => json({
      generatedAt,
      users: {
        total: -1,
        active: 0,
        inactive: 0,
        suspended: 0,
      },
    }),
  );

  await assert.rejects(
    api(userId, access()),
    status(0),
  );
});

test('DA20 - immutable validated response', async (t) => {
  const { api } = setup(t);

  const result = await api(userId, access());

  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.users));
  assert.ok(Object.isFrozen(result.news));
  assert.ok(Object.isFrozen(result.audit));
});

test('DA21 - permission snapshot resists mutation', async (t) => {
  const currentAccess = access([
    ...basePermissions,
    'news.read',
  ]);

  const { api } = setup(
    t,
    async () => {
      currentAccess.permissions.push('users.read');

      return json({
        generatedAt,
        users: fullOverview().users,
      });
    },
  );

  await assert.rejects(
    api(userId, currentAccess),
    status(403),
  );
});

test('DA22 - missing token prevents network request', async (t) => {
  const { api, calls } = setup(
    t,
    undefined,
    async () => null,
  );

  await assert.rejects(
    api(userId, access()),
    status(401),
  );

  assert.equal(calls.length, 0);
});

test('DA23 - HTTP 403 is not retried', async (t) => {
  const { api, calls, tokenCalls } = setup(
    t,
    async () => json({ message: 'Forbidden' }, 403),
  );

  await assert.rejects(
    api(userId, access()),
    status(403),
  );

  assert.equal(calls.length, 1);
  assert.equal(tokenCalls.length, 1);
});

test('DA24 - HTTP 503 preserved', async (t) => {
  const { api, calls } = setup(
    t,
    async () => json({ message: 'Internal details' }, 503),
  );

  await assert.rejects(
    api(userId, access()),
    (error) => {
      assert.equal(error.status, 503);
      assert.equal(
        error.message.includes('Internal details'),
        false,
      );
      return true;
    },
  );

  assert.equal(calls.length, 1);
});

test('DA25 - expired token refresh and retry', async (t) => {
  let attempts = 0;

  const { api, calls, tokenCalls } = setup(
    t,
    async () => {
      attempts += 1;

      return attempts === 1
        ? json({}, 401)
        : json(fullOverview());
    },
    async (rejected) =>
      rejected ? 'refreshed-token' : 'initial-token',
  );

  assert.deepEqual(
    await api(userId, access()),
    fullOverview(),
  );

  assert.equal(calls.length, 2);

  assert.deepEqual(
    tokenCalls,
    [undefined, 'initial-token'],
  );

  assert.equal(
    new Headers(calls[1].options.headers)
      .get('Authorization'),
    'Bearer refreshed-token',
  );
});

test('DA26 - repeated 401 invalidates session', async (t) => {
  const { api, calls, invalidations } = setup(
    t,
    async () => json({}, 401),
    async (rejected) =>
      rejected ? 'refreshed-token' : 'initial-token',
  );

  await assert.rejects(
    api(userId, access()),
    status(401),
  );

  assert.equal(calls.length, 2);
  assert.deepEqual(invalidations, ['refreshed-token']);
});

test('DA27 - failed token refresh stops request', async (t) => {
  const { api, calls } = setup(
    t,
    async () => json({}, 401),
    async (rejected) =>
      rejected ? null : 'initial-token',
  );

  await assert.rejects(
    api(userId, access()),
    status(401),
  );

  assert.equal(calls.length, 1);
});

test('DA28 - pre-aborted request performs no work', async (t) => {
  const { api, calls, tokenCalls } = setup(t);

  const controller = new AbortController();
  controller.abort();

  await assert.rejects(
    api(userId, access(), controller.signal),
    { name: 'AbortError' },
  );

  assert.equal(calls.length, 0);
  assert.equal(tokenCalls.length, 0);
});

test('DA29 - cancellation signal forwarded', async (t) => {
  const { api, calls } = setup(t);

  const controller = new AbortController();

  await api(userId, access(), controller.signal);

  assert.equal(
    calls[0].options.signal,
    controller.signal,
  );
});

test('DA30 - cancelled response cannot escape', async (t) => {
  const controller = new AbortController();

  const { api } = setup(
    t,
    async () => {
      controller.abort();
      return json(fullOverview());
    },
  );

  await assert.rejects(
    api(userId, access(), controller.signal),
    { name: 'AbortError' },
  );
});

test('DA31 - network failure is sanitized', async (t) => {
  const { api } = setup(
    t,
    async () => {
      throw new TypeError('Private network details');
    },
  );

  await assert.rejects(
    api(userId, access()),
    (error) => {
      assert.equal(error.status, 0);
      assert.equal(
        error.message.includes('Private network details'),
        false,
      );
      return true;
    },
  );
});

test('DA32 - permissions checked on every request', async (t) => {
  const { api, calls } = setup(t);

  const currentAccess = access();

  await api(userId, currentAccess);

  currentAccess.permissions =
    currentAccess.permissions.filter(
      (permission) => permission !== 'dashboard.read',
    );

  await assert.rejects(
    api(userId, currentAccess),
    status(403),
  );

  assert.equal(calls.length, 1);
});
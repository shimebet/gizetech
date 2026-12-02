import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

import { Context } from '../src/auth/auth-context';
import type { AuthContextValue } from '../src/auth/auth-context';
import type { AuthUser } from '../src/auth/auth-api';

import { AdminAccessProvider } from '../src/admin/AdminAccessProvider';
import { Probe } from './AdminAccessTestProbe';

import type {

  AdminAccessStatus,
} from '../src/admin/admin-access-context';

import type {
  AdminPermission,
  AdminRole,
} from '../src/admin/admin-access.types';

const userA: AuthUser = Object.freeze({
  id: '11111111-1111-4111-8111-111111111111',
  username: 'test_admin_a',
  email: 'admin-a@example.invalid',
  status: 'ACTIVE',
});

const userB: AuthUser = Object.freeze({
  id: '22222222-2222-4222-8222-222222222222',
  username: 'test_admin_b',
  email: 'admin-b@example.invalid',
  status: 'ACTIVE',
});

const fullPermissions: readonly AdminPermission[] = [
  'admin.access',
  'dashboard.read',
  'users.read',
  'roles.read',
  'news.read',
];

const limitedPermissions: readonly AdminPermission[] = [
  'admin.access',
  'dashboard.read',
  'news.read',
];

function accessResponse(
  user: AuthUser = userA,
  permissions: readonly AdminPermission[] = fullPermissions,
  roles: readonly AdminRole[] = ['ADMIN'],
) {
  return {
    userId: user.id,
    roles: [...roles],
    permissions: [...permissions],
  };
}

function assert(
  condition: unknown,
  message: string,
): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function equal(
  actual: unknown,
  expected: unknown,
  message: string,
) {
  if (!Object.is(actual, expected)) {
    throw new Error(
      `${message}: expected ${String(expected)}, got ${String(actual)}`,
    );
  }
}

function delay(ms = 20): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function waitFor(
  predicate: () => boolean,
  label: string,
) {
  const deadline = performance.now() + 4000;

  while (performance.now() < deadline) {
    if (predicate()) {
      return;
    }

    await delay(10);
  }

  throw new Error(`Timeout: ${label}`);
}

interface PendingRequest {
  readonly signal: AbortSignal | null;
  readonly authorization: string | null;
  readonly method: string;
  readonly cache: RequestCache | undefined;
  readonly redirect: RequestRedirect | undefined;
  settled: boolean;
  respond: (body: unknown, status?: number) => void;
}

interface ProbeState {
  status: AdminAccessStatus;
  userId: string | null;
  canAccessAdmin: boolean;
  error: string | null;
  permissions: readonly AdminPermission[];
  roles: readonly AdminRole[];
  usersRead: boolean;
  newsRead: boolean;
  adminRole: boolean;
  editorRole: boolean;
  allPermissions: boolean;
  anyPermission: boolean;
  emptyAll: boolean;
  emptyAny: boolean;
  invalidPermission: boolean;
  invalidRole: boolean;
  invalidAny: boolean;
  immutable: boolean;
}



function createEnvironment() {
  const originalFetch = window.fetch;

  const host = document.createElement('div');

  host.hidden = true;

  document.body.appendChild(host);

  const root = createRoot(host);

  const requests: PendingRequest[] = [];

  const invalidations: string[] = [];

  let mounted = true;

  const noop = async () => {};

  const tokenA: AuthContextValue['getAccessToken'] =
    async (rejectedToken) =>
      rejectedToken ? null : 'mock-token-a';

  const tokenB: AuthContextValue['getAccessToken'] =
    async (rejectedToken) =>
      rejectedToken ? null : 'mock-token-b';

  const invalidateSession = (token: string) => {
    invalidations.push(token);
  };

  let auth: AuthContextValue = {
    user: userA,
    busy: false,
    signIn: noop,
    signUp: noop,
    signOut: noop,
    getAccessToken: tokenA,
    invalidateSession,
  };

  window.fetch = async (input, init) => {
    const address =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;

    const url = new URL(
      address,
      window.location.origin,
    );

    assert(
      url.origin === window.location.origin &&
      url.pathname === '/api/v1/admin/access' &&
      url.search === '',
      `Unexpected network destination: ${url.pathname}`,
    );

    const headers = new Headers(init?.headers);

    return new Promise<Response>((resolve) => {
      const request: PendingRequest = {
        signal: init?.signal ?? null,
        authorization: headers.get('Authorization'),
        method: init?.method ?? 'GET',
        cache: init?.cache,
        redirect: init?.redirect,
        settled: false,

        respond(body, status = 200) {
          assert(
            !request.settled,
            'Request already settled',
          );

          request.settled = true;

          resolve(
            new Response(JSON.stringify(body), {
              status,
              headers: {
                'Content-Type': 'application/json',
              },
            }),
          );
        },
      };

      requests.push(request);
    });
  };

  function render(
    patch: Partial<AuthContextValue> = {},
  ) {
    assert(mounted, 'Test root is unmounted');

    auth = { ...auth, ...patch };

    flushSync(() => {
      root.render(
        <Context.Provider value={auth}>
          <AdminAccessProvider>
            <Probe />
          </AdminAccessProvider>
        </Context.Provider>,
      );
    });
  }

  function state(): ProbeState {
    const element = host.querySelector(
      '#provider-state',
    );

    assert(element, 'Provider probe is missing');

    return JSON.parse(
      element.textContent ?? '',
    ) as ProbeState;
  }

  function expectStatus(
    expected: AdminAccessStatus,
  ) {
    equal(
      state().status,
      expected,
      'Incorrect authorization status',
    );
  }

  function expectNoAccess() {
    const value = state();

    equal(value.userId, null, 'User identity leaked');
    equal(value.canAccessAdmin, false, 'Admin access leaked');
    equal(value.permissions.length, 0, 'Permissions leaked');
    equal(value.roles.length, 0, 'Roles leaked');
    equal(value.usersRead, false, 'User permission leaked');
    equal(value.newsRead, false, 'News permission leaked');
    equal(value.adminRole, false, 'Admin role leaked');
    equal(value.editorRole, false, 'Editor role leaked');
    equal(value.allPermissions, false, 'ALL permission bypass');
    equal(value.anyPermission, false, 'ANY permission bypass');
  }

  async function request(
    index = 0,
  ): Promise<PendingRequest> {
    await waitFor(
      () => requests.length > index,
      `Request ${index + 1}`,
    );

    return requests[index];
  }

  async function waitStatus(
    expected: AdminAccessStatus,
  ) {
    await waitFor(
      () => state().status === expected,
      `Status ${expected}`,
    );

    expectStatus(expected);
  }

  async function authorize(
    user: AuthUser = userA,
    permissions = fullPermissions,
    roles: readonly AdminRole[] = ['ADMIN'],
    index = 0,
  ) {
    const pending = await request(index);

    pending.respond(
      accessResponse(user, permissions, roles),
    );

    await waitStatus('authorized');

    equal(state().userId, user.id, 'Authorized identity');
    equal(state().canAccessAdmin, true, 'Admin access missing');
  }

  function refresh() {
    const button = host.querySelector<HTMLButtonElement>(
      '#provider-refresh',
    );

    assert(button, 'Refresh button missing');

    flushSync(() => button.click());
  }

  function unmount() {
    if (!mounted) {
      return;
    }

    flushSync(() => root.unmount());

    mounted = false;
  }

  async function cleanup() {
    try {
      unmount();

      for (const pending of requests) {
        if (!pending.settled) {
          pending.respond({}, 503);
        }
      }

      await delay(30);
    } finally {
    
      window.fetch = originalFetch;
      host.remove();
    }
  }

  return {
    render,
    state,
    expectStatus,
    expectNoAccess,
    request,
    waitStatus,
    authorize,
    refresh,
    unmount,
    cleanup,
    requests,
    invalidations,
    tokenA,
    tokenB,
  };
}

type Environment = ReturnType<typeof createEnvironment>;

export async function runProviderTests(): Promise<string> {
  const lines = [
    '========================================',
    'GIZE TECH PHASE 7F-4E-3C',
    'AUTHORIZATION PROVIDER SECURITY TESTS',
    '========================================',
  ];

  const started = performance.now();

  let passed = 0;
  let failed = 0;

  async function test(
    name: string,
    execute: (env: Environment) => Promise<void>,
  ) {
    const env = createEnvironment();

    try {
      await execute(env);

      passed++;
      lines.push(`PASS: ${name}`);
    } catch (reason) {
      failed++;
      lines.push(`FAIL: ${name}`);
      lines.push(`ERROR: ${String(reason)}`);
    } finally {
      await env.cleanup();
    }
  }

  await test('AP01: Unauthenticated access', async (env) => {
    env.render({ user: null });
    env.expectStatus('unauthenticated');
    env.expectNoAccess();

    await delay(40);

    equal(env.requests.length, 0, 'Unexpected request');
  });

  await test('AP02: Authentication busy protection', async (env) => {
    env.render({ busy: true });
    env.expectStatus('loading');
    env.expectNoAccess();

    await delay(40);

    equal(env.requests.length, 0, 'Request during authentication');
  });

  await test('AP03: Inactive account rejection', async (env) => {
    env.render({
      user: { ...userA, status: 'INACTIVE' },
    });

    env.expectStatus('denied');
    env.expectNoAccess();

    await delay(30);

    equal(env.requests.length, 0, 'Inactive user request');

    env.render({
      user: { ...userA, status: 'SUSPENDED' },
    });

    env.expectStatus('denied');
    env.expectNoAccess();

    await delay(30);

    equal(env.requests.length, 0, 'Suspended user request');
  });

  await test('AP04: Valid administrator access', async (env) => {
    env.render();

    env.expectStatus('loading');

    const request = await env.request();

    equal(request.method, 'GET', 'Incorrect method');
    equal(request.authorization, 'Bearer mock-token-a', 'Bearer token');
    equal(request.cache, 'no-store', 'Cache protection');
    equal(request.redirect, 'error', 'Redirect protection');

    await env.authorize();

    equal(env.state().adminRole, true, 'Admin role missing');
    equal(env.state().immutable, true, 'Mutable authorization');
    equal(env.state().usersRead, true, 'User permission missing');
    equal(env.state().allPermissions, true, 'ALL permission check');
  });

  await test('AP05: Permission-based access', async (env) => {
    env.render();

    await env.authorize(
      userA,
      limitedPermissions,
      ['EDITOR'],
    );

    const state = env.state();

    equal(state.newsRead, true, 'News permission missing');
    equal(state.usersRead, false, 'Unexpected users permission');
    equal(state.adminRole, false, 'Unexpected admin role');
    equal(state.editorRole, true, 'Editor role missing');
    equal(state.allPermissions, false, 'ALL permission bypass');
    equal(state.anyPermission, true, 'ANY permission missing');
    equal(state.emptyAll, false, 'Empty ALL accepted');
    equal(state.emptyAny, false, 'Empty ANY accepted');
    equal(state.invalidPermission, false, 'Unknown permission accepted');
    equal(state.invalidRole, false, 'Unknown role accepted');
    equal(state.invalidAny, false, 'Malformed ANY accepted');
  });

  await test('AP06: Missing administrator permission', async (env) => {
    env.render();

    const request = await env.request();

    request.respond(
      accessResponse(userA, ['dashboard.read'], ['SUPER_ADMIN']),
    );

    await env.waitStatus('denied');
    env.expectNoAccess();
  });

  await test('AP07: Incorrect user identity', async (env) => {
    env.render();

    const request = await env.request();

    request.respond(accessResponse(userB));

    await env.waitStatus('denied');
    env.expectNoAccess();
  });

  await test('AP08: Account switching', async (env) => {
    env.render();

    await env.authorize();

    env.render({
      user: userB,
      getAccessToken: env.tokenB,
    });

    env.expectStatus('loading');
    env.expectNoAccess();

    const request = await env.request(1);

    equal(request.authorization, 'Bearer mock-token-b', 'Wrong account token');

    await env.authorize(
      userB,
      limitedPermissions,
      ['EDITOR'],
      1,
    );

    equal(env.state().usersRead, false, 'Old permission retained');
  });

  await test('AP09: Logout permission removal', async (env) => {
    env.render();

    await env.authorize();

    env.render({ user: null });

    env.expectStatus('unauthenticated');
    env.expectNoAccess();

    await delay(40);

    equal(env.requests.length, 1, 'Unexpected logout request');
  });

  await test('AP10: Delayed obsolete response', async (env) => {
    env.render();

    const oldRequest = await env.request();

    env.render({
      user: userB,
      getAccessToken: env.tokenB,
    });

    await env.authorize(
      userB,
      limitedPermissions,
      ['EDITOR'],
      1,
    );

    oldRequest.respond(accessResponse(userA));

    await delay(50);

    env.expectStatus('authorized');

    equal(env.state().userId, userB.id, 'Obsolete identity accepted');
    equal(env.state().usersRead, false, 'Obsolete permission accepted');
  });

  await test('AP11: Request cancellation', async (env) => {
    env.render();

    const request = await env.request();

    assert(request.signal, 'Missing cancellation signal');

    env.render({ user: null });

    equal(request.signal.aborted, true, 'Request not aborted');

    request.respond(accessResponse());

    await delay(40);

    env.expectStatus('unauthenticated');
    env.expectNoAccess();
  });

  await test('AP12: Permission refresh', async (env) => {
    env.render();

    await env.authorize();

    env.refresh();

    env.expectStatus('loading');
    env.expectNoAccess();

    await env.authorize(
      userA,
      limitedPermissions,
      ['EDITOR'],
      1,
    );

    equal(env.state().usersRead, false, 'Revoked permission retained');
    equal(env.state().newsRead, true, 'Valid permission missing');
  });

  await test('AP13: HTTP 401 handling', async (env) => {
    env.render();

    const request = await env.request();

    request.respond({ message: 'private server detail' }, 401);

    await env.waitStatus('denied');
    env.expectNoAccess();

    equal(env.invalidations.length, 1, 'Session not invalidated');
    equal(env.invalidations[0], 'mock-token-a', 'Wrong invalidated token');
    equal(env.requests.length, 1, 'Invalid token retried');
    equal(env.state().error, 'Administration access denied.', 'Unsanitized error');
  });

  await test('AP14: HTTP 403 handling', async (env) => {
    env.render();

    const request = await env.request();

    request.respond({ message: 'private server detail' }, 403);

    await env.waitStatus('denied');
    env.expectNoAccess();

    equal(env.invalidations.length, 0, 'Valid session invalidated');
    equal(env.requests.length, 1, 'Forbidden request retried');
  });

  await test('AP15: HTTP 503 handling', async (env) => {
    env.render();

    const request = await env.request();

    request.respond({ message: 'private database detail' }, 503);

    await env.waitStatus('error');
    env.expectNoAccess();

    equal(
      env.state().error,
      'Unable to verify administrator access.',
      'Unsanitized service error',
    );

    env.refresh();

    env.expectStatus('loading');

    await env.authorize(
      userA,
      fullPermissions,
      ['ADMIN'],
      1,
    );
  });

  await test('AP16: Malformed authorization response', async (env) => {
    env.render();

    const request = await env.request();

    request.respond({
      userId: userA.id,
      roles: ['ADMIN'],
      permissions: [
        'admin.access',
        'unknown.permission',
      ],
    });

    await env.waitStatus('error');
    env.expectNoAccess();

    env.refresh();

    const duplicate = await env.request(1);

    duplicate.respond({
      userId: userA.id,
      roles: ['ADMIN'],
      permissions: [
        'admin.access',
        'admin.access',
      ],
    });

    await env.waitStatus('error');
    env.expectNoAccess();
  });

  await test('AP17: Authentication interruption and recovery', async (env) => {
    env.render();

    await env.authorize();

    env.render({ busy: true });

    env.expectStatus('loading');
    env.expectNoAccess();

    env.render({ busy: false });

    env.expectStatus('loading');
    env.expectNoAccess();

    const request = await env.request(1);

    request.respond({}, 403);

    await env.waitStatus('denied');
    env.expectNoAccess();
  });

  await test('AP18: Token provider identity change', async (env) => {
    env.render();

    await env.authorize();

    env.render({
      getAccessToken: env.tokenB,
    });

    env.expectStatus('loading');
    env.expectNoAccess();

    const request = await env.request(1);

    equal(request.authorization, 'Bearer mock-token-b', 'Old token provider used');

    await env.authorize(
      userA,
      limitedPermissions,
      ['EDITOR'],
      1,
    );

    equal(env.state().usersRead, false, 'Old permission snapshot reused');
  });

  await test('AP19: Component unmount protection', async (env) => {
    env.render();

    const request = await env.request();

    assert(request.signal, 'Missing cancellation signal');

    env.unmount();

    equal(request.signal.aborted, true, 'Unmount did not abort request');

    request.respond(accessResponse());

    await delay(40);

    equal(env.requests.length, 1, 'Unexpected post-unmount request');
  });

  await test('AP20: Cross-account permission isolation', async (env) => {
    env.render();

    await env.authorize();

    env.refresh();

    const obsolete = await env.request(1);

    env.render({ user: null });

    env.expectStatus('unauthenticated');
    env.expectNoAccess();

    env.render({
      user: userB,
      getAccessToken: env.tokenB,
    });

    env.expectStatus('loading');
    env.expectNoAccess();

    await env.authorize(
      userB,
      limitedPermissions,
      ['EDITOR'],
      2,
    );

    obsolete.respond(accessResponse(userA));

    await delay(50);

    env.expectStatus('authorized');

    equal(env.state().userId, userB.id, 'Cross-account identity leak');
    equal(env.state().usersRead, false, 'Cross-account permission leak');
    equal(env.state().newsRead, true, 'Current permission missing');
  });

  lines.push('');
  lines.push(`TOTAL: ${passed + failed}`);
  lines.push(`PASSED: ${passed}`);
  lines.push(`FAILED: ${failed}`);
  lines.push(
    `DURATION: ${(performance.now() - started).toFixed(2)} ms`,
  );
  lines.push('');

  lines.push(
    failed === 0 && passed === 20
      ? 'PHASE 7F-4E-3C PASSED'
      : 'PHASE 7F-4E-3C FAILED',
  );

  return lines.join('\n');
}
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

import { Context } from '../src/auth/auth-context';
import type { AuthContextValue } from '../src/auth/auth-context';
import type { AuthUser } from '../src/auth/auth-api';

import { AdminAccessContext } from '../src/admin/admin-access-context';
import type { AdminAccessContextValue } from '../src/admin/admin-access-context';

import type {
  AdminAccess,
  AdminPermission,
} from '../src/admin/admin-access.types';

import { useDashboardOverview } from '../src/admin/useDashboardOverview';

const output = document.getElementById('results');

if (!output) {
  throw new Error('Missing test output.');
}

const host = document.createElement('div');
document.body.appendChild(host);

const originalFetch = window.fetch;

const userA: AuthUser = {
  id: '11111111-1111-4111-8111-111111111111',
  username: 'dashboard-a',
  email: 'dashboard-a@example.invalid',
  status: 'ACTIVE',
};

const userB: AuthUser = {
  id: '22222222-2222-4222-8222-222222222222',
  username: 'dashboard-b',
  email: 'dashboard-b@example.invalid',
  status: 'ACTIVE',
};

const basePermissions: readonly AdminPermission[] = [
  'admin.access',
  'dashboard.read',
];

const fullPermissions: readonly AdminPermission[] = [
  ...basePermissions,
  'users.read',
  'roles.read',
  'permissions.read',
  'news.read',
  'audit.read',
];

function makeAccess(
  user: AuthUser,
  permissions: readonly AdminPermission[] = fullPermissions,
): AdminAccess {
  return Object.freeze({
    userId: user.id,
    roles: Object.freeze(['ADMIN'] as const),
    permissions: Object.freeze([...permissions]),
  });
}

const accessA = makeAccess(userA);
const accessB = makeAccess(userB);

const newsAccess = makeAccess(userA, [
  ...basePermissions,
  'news.read',
]);

type PendingRequest = {
  signal: AbortSignal | null;
  authorization: string | null;
  resolve: (response: Response) => void;
};

let requests: PendingRequest[] = [];
let unexpected: string[] = [];

let root: ReturnType<typeof createRoot> | null = null;

let refreshCalls = 0;
let invalidations = 0;

let passed = 0;
let failed = 0;

const noopAsync = async () => {};

const tokenProviderA = async (rejected?: string) =>
  rejected ? null : 'mock-token-a';

const tokenProviderB = async (rejected?: string) =>
  rejected ? null : 'mock-token-b';

function invalidateSession() {
  invalidations++;
}

function refreshAccess() {
  refreshCalls++;
}

function log(message: string) {
  output!.textContent += `${message}\n`;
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
  assert(
    Object.is(actual, expected),
    `${message}: expected ${String(expected)}, got ${String(actual)}`,
  );
}

function delay(ms = 0) {
  return new Promise<void>(
    (resolve) => setTimeout(resolve, ms),
  );
}

async function waitFor(
  predicate: () => boolean,
  message: string,
) {
  const deadline = performance.now() + 4000;

  while (performance.now() < deadline) {
    if (predicate()) {
      return;
    }

    await delay(10);
  }

  throw new Error(message);
}

function current() {
  const element = host.querySelector('[data-dashboard-state]');

  assert(element, 'Dashboard probe missing.');

  return JSON.parse(element.textContent ?? '{}') as {
    status: string;
    data: Record<string, unknown> | null;
    error: string | null;
  };
}

function expectHidden(status: string) {
  const state = current();

  equal(state.status, status, 'Incorrect dashboard status');
  equal(state.data, null, 'Dashboard statistics must be hidden');
}

async function waitStatus(status: string) {
  await waitFor(
    () => current().status === status,
    `Expected dashboard status: ${status}`,
  );
}

async function waitRequests(count: number) {
  await waitFor(
    () => requests.length >= count,
    `Expected ${count} dashboard requests.`,
  );
}

function authValue(
  user: AuthUser | null,
  busy = false,
): AuthContextValue {
  return {
    user,
    busy,
    signIn: noopAsync,
    signUp: noopAsync,
    signOut: noopAsync,
    getAccessToken:
      user?.id === userB.id
        ? tokenProviderB
        : tokenProviderA,
    invalidateSession,
  };
}

function adminValue(
  access: AdminAccess | null,
  status: AdminAccessContextValue['status'] = 'authorized',
): AdminAccessContextValue {
  const permissions = new Set(access?.permissions ?? []);

  const allowed =
    status === 'authorized' &&
    permissions.has('admin.access');

  return {
    status,
    access,
    error: null,
    canAccessAdmin: allowed,
    hasPermission: (permission) =>
      allowed && permissions.has(permission),
    hasAllPermissions: (required) =>
      allowed && required.length > 0 &&
      required.every((permission) => permissions.has(permission)),
    hasAnyPermission: (required) =>
      allowed && required.some((permission) => permissions.has(permission)),
    hasRole: (role) =>
      allowed && (access?.roles.includes(role) ?? false),
    refresh: refreshAccess,
  };
}

export function Probe() {
  const dashboard = useDashboardOverview();

  return (
    <>
      <pre data-dashboard-state>
        {JSON.stringify({
          status: dashboard.status,
          data: dashboard.data,
          error: dashboard.error,
        })}
      </pre>

      <button
        type="button"
        data-dashboard-refresh
        onClick={dashboard.refresh}
      >
        Refresh
      </button>
    </>
  );
}

function render(
  user: AuthUser | null = userA,
  access: AdminAccess | null = accessA,
  status: AdminAccessContextValue['status'] = 'authorized',
  busy = false,
) {
  if (!root) {
    root = createRoot(host);
  }

  const currentRoot = root;

  flushSync(() => {
    currentRoot.render(
      <Context.Provider value={authValue(user, busy)}>
        <AdminAccessContext.Provider value={adminValue(access, status)}>
          <Probe />
        </AdminAccessContext.Provider>
      </Context.Provider>,
    );
  });
}

function refreshDashboard() {
  const button = host.querySelector<HTMLButtonElement>(
    '[data-dashboard-refresh]',
  );

  assert(button, 'Refresh button missing.');

  flushSync(() => {
    button.click();
  });
}

function unmount() {
  if (root) {
    const currentRoot = root;

    flushSync(() => {
      currentRoot.unmount();
    });

    root = null;
  }
}

function statistics(total = 10) {
  return {
    generatedAt: '2026-12-02T10:00:00.000Z',
    users: {
      total,
      active: total,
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
      last24Hours: 1,
      last7Days: 2,
    },
  };
}

function newsStatistics() {
  const data = statistics();

  return {
    generatedAt: data.generatedAt,
    news: data.news,
  };
}

function respond(
  index: number,
  body: unknown,
  status = 200,
) {
  const request = requests[index];

  assert(request, `Missing request ${index}.`);

  request.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    }),
  );
}

async function ready(total = 10) {
  render();

  await waitRequests(1);

  respond(0, statistics(total));

  await waitStatus('ready');
}

function userTotal() {
  const users = current().data?.users as
    | { total: number }
    | undefined;

  return users?.total;
}

window.fetch = ((
  input: RequestInfo | URL,
  init?: RequestInit,
) => {
  const rawUrl =
    input instanceof Request
      ? input.url
      : String(input);

  const url = new URL(rawUrl, window.location.origin);

  const method = (init?.method ?? 'GET').toUpperCase();

  if (
    url.origin !== window.location.origin ||
    url.pathname !== '/api/v1/admin/dashboard' ||
    method !== 'GET'
  ) {
    unexpected.push(`${method} ${url.pathname}`);

    return Promise.reject(
      new Error('Unexpected test network request.'),
    );
  }

  const headers = new Headers(init?.headers);

  // Deliberately ignore abort to simulate late responses.
  return new Promise<Response>((resolve) => {
    requests.push({
      signal: init?.signal ?? null,
      authorization: headers.get('Authorization'),
      resolve,
    });
  });
}) as typeof window.fetch;

async function test(
  name: string,
  run: () => Promise<void>,
) {
  requests = [];
  unexpected = [];
  refreshCalls = 0;
  invalidations = 0;

  try {
    await run();

    equal(unexpected.length, 0, 'Unexpected network requests');

    passed++;
    log(`PASS: ${name}`);
  } catch (error) {
    failed++;

    log(`FAIL: ${name}`);
    log(`ERROR: ${String(error)}`);
  } finally {
    unmount();

    for (const request of requests) {
      request.resolve(
        new Response(JSON.stringify(null), {
          status: 200,
        }),
      );
    }

    await delay(30);
  }
}

async function run() {
  const started = performance.now();

  log('========================================');
  log('GIZE TECH PHASE 7F-4D-2C');
  log('DASHBOARD HOOK SECURITY TESTS');
  log('========================================');

  await test('DH01: Unauthenticated user', async () => {
    render(null, null, 'unauthenticated');

    expectHidden('unauthenticated');

    await delay(30);

    equal(requests.length, 0, 'Unexpected request');
  });

  await test('DH02: Authentication loading', async () => {
    render(userA, accessA, 'authorized', true);

    expectHidden('loading');

    await delay(30);

    equal(requests.length, 0, 'Unexpected request');
  });

  await test('DH03: Permission verification loading', async () => {
    render(userA, null, 'loading');

    expectHidden('loading');

    await delay(30);

    equal(requests.length, 0, 'Unexpected request');
  });

  await test('DH04: Administration access denied', async () => {
    render(userA, null, 'denied');

    expectHidden('denied');

    await delay(30);

    equal(requests.length, 0, 'Unexpected request');
  });

  await test('DH05: Missing dashboard permission', async () => {
    render(userA, makeAccess(userA, ['admin.access']));

    expectHidden('denied');

    await delay(30);

    equal(requests.length, 0, 'Unexpected request');
  });

  await test('DH06: Mismatched user identity', async () => {
    render(userA, accessB);

    expectHidden('denied');

    await delay(30);

    equal(requests.length, 0, 'Unexpected request');
  });

  await test('DH07: Successful dashboard loading', async () => {
    await ready();

    equal(userTotal(), 10, 'Incorrect user statistics');

    equal(
      requests[0].authorization,
      'Bearer mock-token-a',
      'Incorrect authorization header',
    );

    equal(current().error, null, 'Unexpected error');
  });

  await test('DH08: Limited-permission dashboard', async () => {
    render(userA, newsAccess);

    await waitRequests(1);

    respond(0, newsStatistics());

    await waitStatus('ready');

    assert(current().data?.news, 'News statistics missing');

    equal(
      Object.keys(current().data ?? {}).sort().join(','),
      'generatedAt,news',
      'Unexpected statistics exposed',
    );
  });

  await test('DH09: Manual refresh', async () => {
    await ready();

    refreshDashboard();

    await waitRequests(2);

    respond(1, statistics(20));

    await waitStatus('ready');

    equal(userTotal(), 20, 'Statistics were not refreshed');
  });

  await test('DH10: Previous statistics hidden during refresh', async () => {
    await ready();

    refreshDashboard();

    expectHidden('loading');

    await waitRequests(2);

    respond(1, statistics(20));

    await waitStatus('ready');
  });

  await test('DH11: Different-user session isolation', async () => {
    await ready(101);

    render(userB, accessB);

    expectHidden('loading');

    await waitRequests(2);

    equal(
      requests[1].authorization,
      'Bearer mock-token-b',
      'Wrong session token',
    );

    respond(1, statistics(202));

    await waitStatus('ready');

    equal(userTotal(), 202, 'Incorrect new-session statistics');
  });

  await test('DH12: Same-user reauthentication', async () => {
    await ready(101);

    const newSession = { ...userA };

    render(newSession, makeAccess(newSession));

    expectHidden('loading');

    await waitRequests(2);

    respond(1, statistics(303));

    await waitStatus('ready');

    equal(userTotal(), 303, 'Old session statistics retained');
  });

  await test('DH13: Permission change isolation', async () => {
    await ready();

    render(userA, newsAccess);

    expectHidden('loading');

    await waitRequests(2);

    respond(1, newsStatistics());

    await waitStatus('ready');

    equal(current().data?.users, undefined, 'Restricted data exposed');

    assert(current().data?.news, 'Allowed statistics missing');
  });

  await test('DH14: Delayed obsolete response rejection', async () => {
    render();

    await waitRequests(1);

    render(userB, accessB);

    await waitRequests(2);

    respond(1, statistics(202));

    await waitStatus('ready');

    respond(0, statistics(101));

    await delay(50);

    equal(userTotal(), 202, 'Obsolete response overwrote data');
  });

  await test('DH15: Request cancellation', async () => {
    render();

    await waitRequests(1);

    assert(requests[0].signal, 'Missing cancellation signal');

    render(userB, accessB);

    await waitRequests(2);

    equal(requests[0].signal?.aborted, true, 'Old request not cancelled');

    equal(requests[1].signal?.aborted, false, 'New request cancelled');

    respond(1, statistics());
  });

  await test('DH16: HTTP 401 handling', async () => {
    render();

    await waitRequests(1);

    respond(0, {}, 401);

    await waitStatus('denied');

    expectHidden('denied');

    equal(invalidations, 1, 'Session invalidation missing');
  });

  await test('DH17: HTTP 403 handling', async () => {
    render();

    await waitRequests(1);

    respond(0, {}, 403);

    await waitStatus('denied');

    expectHidden('denied');

    equal(invalidations, 0, 'Unexpected session invalidation');
  });

  await test('DH18: HTTP 503 handling', async () => {
    render();

    await waitRequests(1);

    respond(0, {}, 503);

    await waitStatus('error');

    expectHidden('error');

    assert(
      current().error?.includes('temporarily unavailable'),
      'Expected service error missing',
    );
  });

  await test('DH19: Permission revalidation on retry', async () => {
    render();

    await waitRequests(1);

    respond(0, {}, 403);

    await waitStatus('denied');

    refreshDashboard();

    equal(refreshCalls, 1, 'Permission revalidation missing');

    render(userA, null, 'loading');

    expectHidden('loading');

    render(userA, makeAccess(userA));

    await waitRequests(2);

    respond(requests.length - 1, statistics());

    await waitStatus('ready');
  });

  await test('DH20: Component unmount cancellation', async () => {
    render();

    await waitRequests(1);

    unmount();

    equal(requests[0].signal?.aborted, true, 'Unmount did not cancel request');

    respond(0, statistics());

    await delay(30);

    equal(host.childElementCount, 0, 'Unmounted component restored');
  });

  await test('DH21: Temporary authorization loss and restoration', async () => {
    await ready(101);

    render(userA, accessA, 'denied');

    expectHidden('denied');

    render(userA, accessA, 'authorized');

    // Old statistics must not reappear before a fresh response.
    expectHidden('loading');

    await waitRequests(2);

    respond(1, statistics(202));

    await waitStatus('ready');

    equal(userTotal(), 202, 'Stale authorization snapshot reused');
  });

  await test('DH22: Unauthorized statistics rejection', async () => {
    render(userA, newsAccess);

    await waitRequests(1);

    respond(0, statistics());

    await waitStatus('denied');

    expectHidden('denied');
  });

  await test('DH23: Malformed statistics rejection', async () => {
    render();

    await waitRequests(1);

    respond(0, {
      ...statistics(),
      users: {
        total: -1,
        active: 10,
        inactive: 0,
        suspended: 0,
      },
    });

    await waitStatus('error');

    expectHidden('error');
  });

  await test('DH24: Logout data isolation', async () => {
    await ready(101);

    render(null, null, 'unauthenticated');

    expectHidden('unauthenticated');

    render(userB, accessB);

    expectHidden('loading');

    await waitRequests(2);

    respond(1, statistics(202));

    await waitStatus('ready');

    equal(userTotal(), 202, 'Logged-out statistics retained');
  });

  log('');
  log(`TOTAL: ${passed + failed}`);
  log(`PASSED: ${passed}`);
  log(`FAILED: ${failed}`);
  log(`DURATION: ${(performance.now() - started).toFixed(2)} ms`);
  log('');

  log(
    passed === 24 && failed === 0
      ? 'PHASE 7F-4D-2C PASSED'
      : 'PHASE 7F-4D-2C FAILED',
  );
}

void run()
  .catch((error) => {
    log(`HARNESS FAILURE: ${String(error)}`);
  })
  .finally(() => {
    unmount();
    window.fetch = originalFetch;
    host.remove();
  });
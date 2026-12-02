import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import {
  MemoryRouter,
  Routes,
  Route,
} from 'react-router-dom';

import AccountPage from '../src/auth/AccountPage';
import {
  Context,
} from '../src/auth/auth-context';

import type {
  AuthContextValue,
} from '../src/auth/auth-context';

import type {
  AuthUser,
} from '../src/auth/auth-api';

const output = document.getElementById('results');

if (!output) {
  throw new Error('Test output element missing.');
}

const host = document.createElement('div');

document.body.appendChild(host);

const originalFetch = window.fetch;

const userA: AuthUser = {
  id: 'profile-user-a',
  username: 'account-a',
  email: 'account-a@example.invalid',
  firstName: 'Account',
  lastName: 'Alpha',
  status: 'ACTIVE',
};

const userB: AuthUser = {
  id: 'profile-user-b',
  username: 'account-b',
  email: 'account-b@example.invalid',
  firstName: 'Account',
  lastName: 'Beta',
  status: 'ACTIVE',
};

type PendingRequest = {
  signal: AbortSignal | null;
  authorization: string | null;
  resolve: (response: Response) => void;
};

let requests: PendingRequest[] = [];
let unexpectedRequests: string[] = [];

let root: ReturnType<typeof createRoot> | null = null;

let passed = 0;
let failed = 0;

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

function delay(ms = 0) {
  return new Promise<void>(
    (resolve) => setTimeout(resolve, ms),
  );
}

async function waitFor(
  predicate: () => boolean,
  message: string,
) {
  const deadline = performance.now() + 3000;

  while (performance.now() < deadline) {
    if (predicate()) {
      return;
    }

    await delay(10);
  }

  throw new Error(message);
}

function contains(text: string): boolean {
  return host.textContent?.includes(text) ?? false;
}

function loading(): boolean {
  return host.querySelector(
    '[aria-label="Loading account"]',
  ) !== null;
}

function respond(
  index: number,
  body: unknown,
  status = 200,
) {
  const request = requests[index];

  assert(
    request,
    `Request ${index} was not captured.`,
  );

  request.resolve(
    new Response(
      JSON.stringify(body),
      {
        status,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    ),
  );
}

async function waitForRequest(count: number) {
  await waitFor(
    () => requests.length >= count,
    `Expected ${count} profile request(s).`,
  );
}

async function settle() {
  await delay(30);
}

function createContextValue(
  user: AuthUser | null,
  token: string,
): AuthContextValue {
  return {
    user,
    busy: false,
    signIn: async () => {},
    signUp: async () => {},
    signOut: async () => {},
    getAccessToken: async () => token,
    invalidateSession: () => {},
  };
}

function render(
  context: AuthContextValue,
) {
  if (!root) {
    root = createRoot(host);
  }

  const currentRoot = root;

  flushSync(() => {
    currentRoot.render(
      <Context.Provider value={context}>
        <MemoryRouter initialEntries={['/account']}>
          <Routes>
            <Route
              path="/account"
              element={<AccountPage />}
            />
            <Route
              path="/login"
              element={<div>LOGIN REDIRECT</div>}
            />
          </Routes>
        </MemoryRouter>
      </Context.Provider>,
    );
  });
}

window.fetch = ((
  input: RequestInfo | URL,
  init?: RequestInit,
) => {
  const rawUrl =
    input instanceof Request
      ? input.url
      : String(input);

  const url = new URL(
    rawUrl,
    window.location.origin,
  );

  const method = (
    init?.method ?? 'GET'
  ).toUpperCase();

  if (
    url.origin !== window.location.origin ||
    url.pathname !== '/api/v1/auth/me' ||
    method !== 'GET'
  ) {
    unexpectedRequests.push(
      `${method} ${url.pathname}`,
    );

    return Promise.reject(
      new Error('Unexpected test network request.'),
    );
  }

  const headers = new Headers(init?.headers);

  // Intentionally allow a delayed response to resolve
  // even after abort, to test component-level isolation.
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
  unexpectedRequests = [];

  try {
    await run();

    assert(
      unexpectedRequests.length === 0,
      'Unexpected network request detected.',
    );

    passed += 1;
    log(`PASS: ${name}`);
  } catch (reason) {
    failed += 1;

    const message =
      reason instanceof Error
        ? reason.message
        : String(reason);

    log(`FAIL: ${name}`);
    log(`      ${message}`);
  } finally {
    if (root) {
      const currentRoot = root;

      flushSync(() => {
        currentRoot.unmount();
      });

      root = null;
    }

    for (const request of requests) {
      request.resolve(
        new Response(
          JSON.stringify(null),
          { status: 200 },
        ),
      );
    }

    await settle();
  }
}

async function run() {
  const started = performance.now();

  log('====================================');
  log('GIZE TECH PHASE 6K-3K STEP 7C-3');
  log('ACCOUNT PROFILE SECURITY TESTS');
  log('====================================');
  log('');

  await test('P01: Valid profile accepted', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    assert(
      requests[0].authorization === 'Bearer token-a',
      'Incorrect authorization header.',
    );

    respond(0, {
      ...userA,
      firstName: 'VerifiedAlpha',
    });

    await waitFor(
      () => contains('VerifiedAlpha') && !loading(),
      'Valid profile was not rendered.',
    );
  });

  await test('P02: Incorrect identity rejected', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, userB);

    await waitFor(
      () => contains('Unable to verify your account profile.'),
      'Identity mismatch warning missing.',
    );

    assert(!contains(userB.email), 'Foreign profile rendered.');
    assert(contains(userA.email), 'Current identity missing.');
    assert(!loading(), 'Loading did not finish.');
  });

  await test('P03: Null response rejected', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, null);

    await waitFor(
      () => contains('Unable to verify your account profile.'),
      'Null profile was not rejected.',
    );

    assert(contains(userA.email), 'Current identity missing.');
  });

  await test('P04: Malformed profile rejected', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, {
      ...userA,
      email: 12345,
    });

    await waitFor(
      () => contains('Unable to verify your account profile.'),
      'Malformed profile was not rejected.',
    );

    assert(!contains('12345'), 'Malformed value rendered.');
  });

  await test('P05: Inactive profile rejected', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, {
      ...userA,
      status: 'SUSPENDED',
    });

    await waitFor(
      () => contains('Unable to verify your account profile.'),
      'Inactive profile was not rejected.',
    );

    assert(!contains('SUSPENDED'), 'Inactive profile rendered.');
  });

  await test('P06: Previous account profile discarded', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, {
      ...userA,
      firstName: 'PrivateAlpha',
    });

    await waitFor(
      () => contains('PrivateAlpha'),
      'Initial profile not rendered.',
    );

    render(createContextValue(userB, 'token-b'));

    assert(
      !contains('PrivateAlpha') && !contains(userA.email),
      'Previous account data remained visible.',
    );

    assert(contains(userB.email), 'New account missing.');

    await waitForRequest(2);

    respond(1, userB);

    await waitFor(
      () => !loading(),
      'New account profile did not finish.',
    );
  });

  await test('P07: Delayed previous response ignored', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    render(createContextValue(userB, 'token-b'));

    await waitForRequest(2);

    respond(1, {
      ...userB,
      firstName: 'VerifiedBeta',
    });

    await waitFor(
      () => contains('VerifiedBeta'),
      'New profile was not rendered.',
    );

    respond(0, {
      ...userA,
      firstName: 'DelayedPrivateAlpha',
    });

    await settle();

    assert(
      !contains('DelayedPrivateAlpha'),
      'Delayed foreign response rendered.',
    );

    assert(
      contains('VerifiedBeta'),
      'Current profile was overwritten.',
    );
  });

  await test('P08: Previous request cancelled', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    assert(
      requests[0].signal &&
      !requests[0].signal.aborted,
      'Initial request signal missing.',
    );

    render(createContextValue(userB, 'token-b'));

    await waitForRequest(2);

    assert(
      requests[0].signal?.aborted,
      'Previous request was not cancelled.',
    );

    assert(
      requests[1].signal &&
      !requests[1].signal.aborted,
      'New request incorrectly cancelled.',
    );

    respond(1, userB);
  });

  await test('P09: Same-user reauthentication isolation', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, {
      ...userA,
      firstName: 'OldSessionProfile',
    });

    await waitFor(
      () => contains('OldSessionProfile'),
      'Initial session profile missing.',
    );

    const newIdentity = { ...userA };

    render(
      createContextValue(
        newIdentity,
        'token-a-new-session',
      ),
    );

    assert(
      !contains('OldSessionProfile'),
      'Previous same-user session profile remained visible.',
    );

    await waitForRequest(2);

    respond(1, {
      ...newIdentity,
      firstName: 'NewSessionProfile',
    });

    await waitFor(
      () => contains('NewSessionProfile'),
      'New session profile missing.',
    );
  });

  await test('P10: Previous session error discarded', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, { message: 'Test error' }, 500);

    await waitFor(
      () => contains('Unable to load your account.'),
      'Expected account error missing.',
    );

    render(createContextValue(userB, 'token-b'));

    assert(
      !contains('Unable to load your account.'),
      'Previous session error remained visible.',
    );

    await waitForRequest(2);

    respond(1, userB);
  });

  await test('P11: Loading state isolated', async () => {
    render(createContextValue(userA, 'token-a'));

    await waitForRequest(1);

    respond(0, userA);

    await waitFor(
      () => !loading(),
      'Initial profile did not finish loading.',
    );

    render(createContextValue(userB, 'token-b'));

    assert(
      loading(),
      'New account did not receive a fresh loading state.',
    );

    await waitForRequest(2);

    respond(1, userB);

    await waitFor(
      () => !loading(),
      'New account loading did not finish.',
    );
  });

  await test('P12: Unauthenticated access redirected', async () => {
    render(createContextValue(null, ''));

    await waitFor(
      () => contains('LOGIN REDIRECT'),
      'Unauthenticated account access was not redirected.',
    );

    assert(
      requests.length === 0,
      'Unauthenticated profile request was issued.',
    );
  });

  log('');
  log(`TOTAL: ${passed + failed}`);
  log(`PASSED: ${passed}`);
  log(`FAILED: ${failed}`);

  log(
    `DURATION: ${(performance.now() - started).toFixed(2)} ms`,
  );

  log('');

  log(
    passed === 12 && failed === 0
      ? 'PHASE 6K-3K STEP 7C-3 PASSED'
      : 'PHASE 6K-3K STEP 7C-3 FAILED',
  );
}

void run()
  .catch((reason) => {
    log(`HARNESS FAILURE: ${String(reason)}`);
  })
  .finally(() => {
    window.fetch = originalFetch;

    if (root) {
      root.unmount();
      root = null;
    }

    host.remove();
  });

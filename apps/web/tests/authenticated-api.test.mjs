import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ApiRequestError,
  createAuthenticatedApi,
} from '../src/auth/authenticated-api.ts';

globalThis.window = {
  location: {
    origin: 'http://localhost:5173',
  },
};

const originalFetch = globalThis.fetch;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

function mockFetch(handler) {
  const calls = [];

  globalThis.fetch = async (path, options) => {
    calls.push({ path, options });
    return handler(path, options, calls.length);
  };

  return calls;
}

function restoreFetch() {
  globalThis.fetch = originalFetch;
}

function hasStatus(status) {
  return (error) =>
    error instanceof ApiRequestError &&
    error.status === status;
}

test.afterEach(() => {
  restoreFetch();
});

test('T01: Valid access token', async () => {
  const calls = mockFetch(() =>
    jsonResponse({ username: 'test-user' }),
  );

  const api = createAuthenticatedApi(
    async () => 'test-token',
  );

  const result = await api('/api/v1/auth/me');

  assert.equal(result.username, 'test-user');
  assert.equal(calls.length, 1);

  assert.equal(
    calls[0].options.headers.get('Authorization'),
    'Bearer test-token',
  );

  assert.equal(calls[0].options.redirect, 'error');
  assert.equal(calls[0].options.cache, 'no-store');
});

test('T02: Missing access token', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}),
  );

  const api = createAuthenticatedApi(
    async () => null,
  );

  await assert.rejects(
    api('/api/v1/auth/me'),
    hasStatus(401),
  );

  assert.equal(calls.length, 0);
});

test('T03: GET refresh and retry once', async () => {
  const calls = mockFetch((_path, _options, count) =>
    count === 1
      ? jsonResponse({}, 401)
      : jsonResponse({ recovered: true }),
  );

  const tokenRequests = [];

  const api = createAuthenticatedApi(
    async (rejectedToken) => {
      tokenRequests.push(rejectedToken);

      return rejectedToken
        ? 'new-token'
        : 'old-token';
    },
  );

  const result = await api('/api/v1/auth/me');

  assert.equal(result.recovered, true);
  assert.equal(calls.length, 2);

  assert.deepEqual(
    tokenRequests,
    [undefined, 'old-token'],
  );

  assert.equal(
    calls[1].options.headers.get('Authorization'),
    'Bearer new-token',
  );
});

test('T04: Repeated 401 invalidates session', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}, 401),
  );

  const invalidated = [];

  const api = createAuthenticatedApi(
    async (rejectedToken) =>
      rejectedToken ? 'new-token' : 'old-token',
    (token) => invalidated.push(token),
  );

  await assert.rejects(
    api('/api/v1/auth/me'),
    hasStatus(401),
  );

  assert.equal(calls.length, 2);
  assert.deepEqual(invalidated, ['new-token']);
});

test('T05: Unauthorized POST is not repeated', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}, 401),
  );

  let tokenRequests = 0;

  const api = createAuthenticatedApi(async () => {
    tokenRequests++;
    return 'test-token';
  });

  await assert.rejects(
    api('/api/v1/example', {
      method: 'POST',
      body: JSON.stringify({ value: 1 }),
    }),
    hasStatus(401),
  );

  assert.equal(calls.length, 1);
  assert.equal(tokenRequests, 1);
});

test('T06: Refresh failure stops retry', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}, 401),
  );

  const api = createAuthenticatedApi(
    async (rejectedToken) =>
      rejectedToken ? null : 'old-token',
  );

  await assert.rejects(
    api('/api/v1/auth/me'),
    hasStatus(401),
  );

  assert.equal(calls.length, 1);
});

test('T07: External destination rejected', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}),
  );

  const api = createAuthenticatedApi(
    async () => 'test-token',
  );

  await assert.rejects(
    api('https://example.com/api/v1/auth/me'),
    hasStatus(0),
  );

  assert.equal(calls.length, 0);
});

test('T08: Invalid API path rejected', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}),
  );

  const api = createAuthenticatedApi(
    async () => 'test-token',
  );

  await assert.rejects(
    api('/api/v1/../../outside'),
    hasStatus(0),
  );

  assert.equal(calls.length, 0);
});

test('T09: HTTP 403 permission error', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}, 403),
  );

  const invalidated = [];

  const api = createAuthenticatedApi(
    async () => 'test-token',
    (token) => invalidated.push(token),
  );

  await assert.rejects(
    api('/api/v1/admin'),
    hasStatus(403),
  );

  assert.equal(calls.length, 1);
  assert.equal(invalidated.length, 0);
});

test('T10: HTTP 204 empty response', async () => {
  mockFetch(() =>
    new Response(null, { status: 204 }),
  );

  const api = createAuthenticatedApi(
    async () => 'test-token',
  );

  const result = await api('/api/v1/example', {
    method: 'DELETE',
  });

  assert.equal(result, undefined);
});

test('T11: Network failure handled', async () => {
  mockFetch(() => {
    throw new TypeError('Simulated network failure');
  });

  const api = createAuthenticatedApi(
    async () => 'test-token',
  );

  await assert.rejects(
    api('/api/v1/auth/me'),
    hasStatus(0),
  );
});

test('T12: Rejected cross-session recovery stops retry', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}, 401),
  );

  const invalidated = [];

  const api = createAuthenticatedApi(
    async (rejectedToken) =>
      rejectedToken ? null : 'session-a-token',
    (token) => invalidated.push(token),
  );

  await assert.rejects(
    api('/api/v1/auth/me'),
    hasStatus(401),
  );

  assert.equal(calls.length, 1);

  assert.deepEqual(
    invalidated,
    ['session-a-token'],
  );
});

test('T13: FormData preserves multipart handling', async () => {
  const calls = mockFetch(() =>
    jsonResponse({ uploaded: true }),
  );

  const api = createAuthenticatedApi(
    async () => 'test-token',
  );

  const body = new FormData();

  body.append('name', 'test-upload');

  await api('/api/v1/upload', {
    method: 'POST',
    body,
  });

  assert.equal(calls.length, 1);

  assert.equal(
    calls[0].options.headers.has('Content-Type'),
    false,
  );

  assert.equal(calls[0].options.body, body);
});

test('T14: Unauthorized retry disabled', async () => {
  const calls = mockFetch(() =>
    jsonResponse({}, 401),
  );

  let tokenRequests = 0;

  const api = createAuthenticatedApi(async () => {
    tokenRequests++;
    return 'test-token';
  });

  await assert.rejects(
    api('/api/v1/auth/me', {
      retryUnauthorized: false,
    }),
    hasStatus(401),
  );

  assert.equal(calls.length, 1);
  assert.equal(tokenRequests, 1);
});

test('T15: Request cancellation preserved', async () => {
  mockFetch(() => {
    throw new DOMException(
      'Request aborted',
      'AbortError',
    );
  });

  const api = createAuthenticatedApi(
    async () => 'test-token',
  );

  const controller = new AbortController();

  controller.abort();

  await assert.rejects(
    api('/api/v1/auth/me', {
      signal: controller.signal,
    }),
    (error) => error.name === 'AbortError',
  );
});
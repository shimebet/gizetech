import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ForbiddenException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';

import {
  DashboardController,
} from './dashboard.controller.js';

import type {
  DashboardOverview,
  DashboardService,
} from './dashboard.service.js';

type RequestInput =
  Parameters<DashboardController['getOverview']>[0];

const USER_ID =
  '11111111-1111-4111-8111-111111111111';

const OTHER_ID =
  '22222222-2222-4222-8222-222222222222';

const GENERATED_AT =
  '2026-12-02T08:00:00.000Z';

function request(): RequestInput {
  return {
    user: {
      userId: USER_ID,
      username: 'dashboard-test-user',
    },
  };
}

function overview(): DashboardOverview {
  return {
    generatedAt: GENERATED_AT,
    users: {
      total: 10,
      active: 8,
      inactive: 1,
      suspended: 1,
    },
    administrators: {
      activeAdministrators: 1,
    },
    authorization: {
      roles: 6,
      permissions: 82,
    },
    news: {
      total: 5,
      draft: 1,
      review: 1,
      published: 2,
      archived: 1,
      categories: 2,
    },
    audit: {
      total: 10,
      last24Hours: 2,
      last7Days: 5,
    },
  };
}

function createController(
  implementation: (
    userId: string,
  ) => Promise<DashboardOverview> =
    async () => overview(),
) {
  const calls: string[] = [];

  const service = {
    async getOverview(userId: string) {
      calls.push(userId);
      return implementation(userId);
    },
  };

  const controller = new DashboardController(
    service as unknown as DashboardService,
  );

  return { controller, calls };
}

async function rejectsIdentity(
  value: unknown,
): Promise<void> {
  const { controller, calls } = createController();

  await assert.rejects(
    () => controller.getOverview(
      value as RequestInput,
    ),
    UnauthorizedException,
  );

  assert.equal(calls.length, 0);
}

test('DC01 returns complete dashboard overview', async () => {
  const expected = overview();

  const { controller, calls } = createController(
    async () => expected,
  );

  const result = await controller.getOverview(request());

  assert.deepEqual(result, expected);
  assert.equal(calls.length, 1);
});

test('DC02 passes exact authenticated user ID', async () => {
  const { controller, calls } = createController();

  await controller.getOverview(request());

  assert.deepEqual(calls, [USER_ID]);
});

test('DC03 preserves permission-filtered response', async () => {
  const expected: DashboardOverview = {
    generatedAt: GENERATED_AT,
    news: {
      total: 0,
      draft: 0,
      review: 0,
      published: 0,
      archived: 0,
      categories: 0,
    },
  };

  const { controller } = createController(
    async () => expected,
  );

  const result = await controller.getOverview(request());

  assert.deepEqual(result, expected);

  assert.equal(Object.hasOwn(result, 'users'), false);
  assert.equal(Object.hasOwn(result, 'administrators'), false);
  assert.equal(Object.hasOwn(result, 'authorization'), false);
  assert.equal(Object.hasOwn(result, 'audit'), false);
});

test('DC04 rejects missing request', async () => {
  await rejectsIdentity(undefined);
  await rejectsIdentity(null);
});

test('DC05 rejects missing authenticated user', async () => {
  await rejectsIdentity({});
  await rejectsIdentity({ user: null });
});

test('DC06 rejects missing user ID', async () => {
  await rejectsIdentity({
    user: { username: 'test-user' },
  });
});

test('DC07 rejects empty user ID', async () => {
  await rejectsIdentity({
    user: {
      userId: '',
      username: 'test-user',
    },
  });
});

test('DC08 rejects malformed UUID', async () => {
  for (const userId of [
    'invalid-id',
    ' ',
    '123',
    `${USER_ID}extra`,
  ]) {
    await rejectsIdentity({
      user: {
        userId,
        username: 'test-user',
      },
    });
  }
});

test('DC09 rejects non-string user ID', async () => {
  for (const userId of [123, null, {}, []]) {
    await rejectsIdentity({
      user: {
        userId,
        username: 'test-user',
      },
    });
  }
});

test('DC10 rejects missing username', async () => {
  await rejectsIdentity({
    user: { userId: USER_ID },
  });
});

test('DC11 rejects empty username', async () => {
  await rejectsIdentity({
    user: {
      userId: USER_ID,
      username: '',
    },
  });
});

test('DC12 rejects whitespace username', async () => {
  await rejectsIdentity({
    user: {
      userId: USER_ID,
      username: ' \t\n ',
    },
  });
});

test('DC13 rejects non-string username', async () => {
  for (const username of [123, null, {}, []]) {
    await rejectsIdentity({
      user: {
        userId: USER_ID,
        username,
      },
    });
  }
});

test('DC14 preserves HTTP 403 denial', async () => {
  const failure = new ForbiddenException(
    'Dashboard access denied.',
  );

  const { controller, calls } = createController(
    async () => {
      throw failure;
    },
  );

  await assert.rejects(
    () => controller.getOverview(request()),
    (error: unknown) => error === failure,
  );

  assert.equal(failure.getStatus(), 403);
  assert.deepEqual(calls, [USER_ID]);
});

test('DC15 preserves HTTP 503 failure', async () => {
  const failure = new ServiceUnavailableException(
    'Dashboard statistics are temporarily unavailable.',
  );

  const { controller, calls } = createController(
    async () => {
      throw failure;
    },
  );

  await assert.rejects(
    () => controller.getOverview(request()),
    (error: unknown) => error === failure,
  );

  assert.equal(failure.getStatus(), 503);
  assert.deepEqual(calls, [USER_ID]);
});

test('DC16 ignores client-supplied identity fields', async () => {
  const { controller, calls } = createController();

  const input = {
    ...request(),
    userId: OTHER_ID,
    body: {
      userId: OTHER_ID,
      role: 'SUPER_ADMIN',
    },
    query: {
      userId: OTHER_ID,
    },
    params: {
      userId: OTHER_ID,
    },
  };

  await controller.getOverview(input);

  assert.deepEqual(calls, [USER_ID]);

  await rejectsIdentity({
    body: {
      userId: USER_ID,
      username: 'test-user',
    },
  });
});

test('DC17 requests fresh statistics on each call', async () => {
  let invocation = 0;

  const { controller, calls } = createController(
    async () => {
      invocation++;

      return {
        generatedAt: new Date(
          Date.UTC(2026, 11, 2, 8, invocation),
        ).toISOString(),
      };
    },
  );

  const first = await controller.getOverview(request());
  const second = await controller.getOverview(request());

  assert.notEqual(first.generatedAt, second.generatedAt);
  assert.deepEqual(calls, [USER_ID, USER_ID]);
  assert.equal(invocation, 2);
});

test('DC18 preserves legitimate zero statistics', async () => {
  const expected: DashboardOverview = {
    generatedAt: GENERATED_AT,
    users: {
      total: 0,
      active: 0,
      inactive: 0,
      suspended: 0,
    },
    administrators: {
      activeAdministrators: 0,
    },
    authorization: {
      roles: 0,
      permissions: 0,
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
      total: 0,
      last24Hours: 0,
      last7Days: 0,
    },
  };

  const { controller } = createController(
    async () => expected,
  );

  assert.deepEqual(
    await controller.getOverview(request()),
    expected,
  );
});
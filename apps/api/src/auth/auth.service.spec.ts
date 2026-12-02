import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as argon2 from 'argon2';

import type { JwtService } from '@nestjs/jwt';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { AuthSessionService } from './auth-session.service.js';

import { AuthService } from './auth.service.js';

const TEST_SECRET = 'unit-test-secret-not-for-production';
const TEST_PASSWORD = 'UnitTestPassword123!';

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type SigningCall = {
  payload: Record<string, unknown>;
  options: Record<string, unknown>;
};

async function createFixture() {
  const user = {
    id: 'test-user-id',
    username: 'testuser',
    email: 'test@example.invalid',
    firstName: 'Test',
    lastName: 'User',
    status: 'ACTIVE',
    passwordHash: await argon2.hash(TEST_PASSWORD),
  };

  const signingCalls: SigningCall[] = [];

  let createCalls = 0;
  let rotateCalls = 0;

  const prismaMock = {
    user: {
      findFirst: async () => user,
    },
  };

  const jwtMock = {
    signAsync: async (
      payload: Record<string, unknown>,
      options: Record<string, unknown>,
    ) => {
      signingCalls.push({
        payload: { ...payload },
        options: { ...options },
      });

      return `mock-access-token-${signingCalls.length}`;
    },
  };

  const sessionsMock = {
    createSession: async () => {
      createCalls += 1;

      return {
        sessionId: 'test-session-id',
        refreshToken: `initial-refresh-${createCalls}`,
        refreshExpiresIn: 604800,
      };
    },

    rotateSession: async () => {
      rotateCalls += 1;

      return {
        user: {
          id: user.id,
          username: user.username,
          status: user.status,
        },
        sessionId: 'test-session-id',
        refreshToken: `rotated-refresh-${rotateCalls}`,
        refreshExpiresIn: 604800,
      };
    },
  };

  const service = new AuthService(
    prismaMock as unknown as PrismaService,
    jwtMock as unknown as JwtService,
    sessionsMock as unknown as AuthSessionService,
  );

  return {
    service,
    user,
    signingCalls,
    getCreateCalls: () => createCalls,
    getRotateCalls: () => rotateCalls,
  };
}

async function withSecret<T>(
  secret: string | undefined,
  callback: () => Promise<T>,
): Promise<T> {
  const previous = process.env.JWT_ACCESS_SECRET;

  if (secret === undefined) {
    delete process.env.JWT_ACCESS_SECRET;
  } else {
    process.env.JWT_ACCESS_SECRET = secret;
  }

  try {
    return await callback();
  } finally {
    if (previous === undefined) {
      delete process.env.JWT_ACCESS_SECRET;
    } else {
      process.env.JWT_ACCESS_SECRET = previous;
    }
  }
}

const credentials = {
  identifier: 'testuser',
  password: TEST_PASSWORD,
};

test('J01 login generates a valid JWT identifier', async () => {
  await withSecret(TEST_SECRET, async () => {
    const { service, signingCalls } = await createFixture();

    await service.login(credentials);

    assert.equal(signingCalls.length, 1);

    const jti = signingCalls[0].payload.jti;

    assert.equal(typeof jti, 'string');
    assert.match(String(jti), UUID_V4_PATTERN);
  });
});

test('J02 repeated login generates different JWT identifiers', async () => {
  await withSecret(TEST_SECRET, async () => {
    const { service, signingCalls } = await createFixture();

    await service.login(credentials);
    await service.login(credentials);

    assert.equal(signingCalls.length, 2);

    assert.notEqual(
      signingCalls[0].payload.jti,
      signingCalls[1].payload.jti,
    );
  });
});

test('J03 refresh generates a valid JWT identifier', async () => {
  await withSecret(TEST_SECRET, async () => {
    const { service, signingCalls } = await createFixture();

    await service.refresh('test-refresh-token');

    assert.equal(signingCalls.length, 1);

    const jti = signingCalls[0].payload.jti;

    assert.equal(typeof jti, 'string');
    assert.match(String(jti), UUID_V4_PATTERN);
  });
});

test('J04 consecutive refreshes generate different JWT identifiers', async () => {
  await withSecret(TEST_SECRET, async () => {
    const { service, signingCalls } = await createFixture();

    const first = await service.refresh('test-refresh-token');

    await service.refresh(first.refreshToken);

    assert.equal(signingCalls.length, 2);

    assert.notEqual(
      signingCalls[0].payload.jti,
      signingCalls[1].payload.jti,
    );

    assert.equal(
      signingCalls[0].payload.sid,
      signingCalls[1].payload.sid,
    );
  });
});

test('J05 missing JWT secret prevents token rotation', async () => {
  await withSecret(undefined, async () => {
    const {
      service,
      signingCalls,
      getRotateCalls,
    } = await createFixture();

    await assert.rejects(
      service.refresh('test-refresh-token'),
      { status: 500 },
    );

    assert.equal(getRotateCalls(), 0);
    assert.equal(signingCalls.length, 0);
  });
});

test('J06 missing JWT secret prevents session creation', async () => {
  await withSecret(undefined, async () => {
    const {
      service,
      signingCalls,
      getCreateCalls,
    } = await createFixture();

    await assert.rejects(
      service.login(credentials),
      { status: 500 },
    );

    assert.equal(getCreateCalls(), 0);
    assert.equal(signingCalls.length, 0);
  });
});

test('J07 login preserves JWT signing configuration', async () => {
  await withSecret(TEST_SECRET, async () => {
    const {
      service,
      user,
      signingCalls,
    } = await createFixture();

    const result = await service.login(credentials);

    const { payload, options } = signingCalls[0];

    assert.equal(payload.sub, user.id);
    assert.equal(payload.username, user.username);
    assert.equal(payload.sid, 'test-session-id');

    assert.equal(options.secret, TEST_SECRET);
    assert.equal(options.algorithm, 'HS256');
    assert.equal(options.expiresIn, 900);

    assert.equal(result.tokenType, 'Bearer');
    assert.equal(result.expiresIn, 900);
    assert.equal(result.refreshExpiresIn, 604800);

    assert.equal(result.user.id, user.id);

    assert.equal(
      Object.hasOwn(result.user, 'passwordHash'),
      false,
    );
  });
});

test('J08 refresh preserves JWT signing configuration', async () => {
  await withSecret(TEST_SECRET, async () => {
    const {
      service,
      user,
      signingCalls,
      getRotateCalls,
    } = await createFixture();

    const result = await service.refresh('test-refresh-token');

    const { payload, options } = signingCalls[0];

    assert.equal(payload.sub, user.id);
    assert.equal(payload.username, user.username);
    assert.equal(payload.sid, 'test-session-id');

    assert.equal(options.secret, TEST_SECRET);
    assert.equal(options.algorithm, 'HS256');
    assert.equal(options.expiresIn, 900);

    assert.equal(getRotateCalls(), 1);
    assert.equal(result.tokenType, 'Bearer');
    assert.equal(result.expiresIn, 900);
    assert.equal(result.refreshExpiresIn, 604800);
    assert.equal(result.refreshToken, 'rotated-refresh-1');
  });
});
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'node:crypto';
import { AuthSessionService } from './auth-session.service.js';
import { parseRefreshToken } from './utils/refresh-token.util.js';
import type { PrismaService } from '../prisma/prisma.service.js';

type SessionRecord = {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  user: {
    id: string;
    username: string;
    status: 'ACTIVE' | 'SUSPENDED';
  };
};

function createFixture() {
  const records = new Map<string, SessionRecord>();

  const user = {
    id: 'test-user-id',
    username: 'testuser',
    status: 'ACTIVE' as const,
  };

  const history = new Map<string, {
    sessionId: string;
    tokenDigest: string;
    consumedAt: Date;
    expiresAt: Date;
  }>();

  let failHistoryWrite = false;
  let transactionTail: Promise<void> = Promise.resolve();

  const prismaMock = {
    authSession: {
      create: async ({ data }: {
        data: {
          id: string;
          userId: string;
          refreshTokenHash: string;
          expiresAt: Date;
        };
      }) => {
        const record: SessionRecord = {
          ...data,
          revokedAt: null,
          user,
        };

        records.set(record.id, record);
        return record;
      },

      findUnique: async ({ where }: {
        where: { id: string };
      }) => {
        const record = records.get(where.id);

        if (!record) {
          return null;
        }

        // Simulate Prisma returning an independent result object.
        // Do not expose the mutable in-memory database record.
        return {
          ...record,
          user: { ...record.user },
        };
      },

      updateMany: async ({ where, data }: {
        where: {
          id: string;
          refreshTokenHash?: string;
          revokedAt: null;
          expiresAt?: { gt: Date };
          user?: { status: string };
        };
        data: {
          refreshTokenHash?: string;
          expiresAt?: Date;
          revokedAt?: Date;
        };
      }) => {
        const record = records.get(where.id);

        if (
          !record ||
          record.revokedAt !== null ||
          (where.user && record.user.status !== where.user.status) ||
          (where.refreshTokenHash !== undefined && record.refreshTokenHash !== where.refreshTokenHash) ||
          (where.expiresAt &&
            record.expiresAt <= where.expiresAt.gt)
        ) {
          return { count: 0 };
        }

        if (data.refreshTokenHash) {
          record.refreshTokenHash = data.refreshTokenHash;
        }

        if (data.expiresAt) {
          record.expiresAt = data.expiresAt;
        }

        if (data.revokedAt) {
          record.revokedAt = data.revokedAt;
        }

        return { count: 1 };
      },
    },

    authRefreshTokenHistory: {
      findUnique: async ({ where }: {
        where: { tokenDigest: string };
      }) => {
        return history.get(where.tokenDigest) ?? null;
      },

      create: async ({ data }: {
        data: {
          sessionId: string;
          tokenDigest: string;
          consumedAt: Date;
          expiresAt: Date;
        };
      }) => {
        if (failHistoryWrite) {
          throw new Error('Simulated history write failure');
        }

        if (history.has(data.tokenDigest)) {
          throw new Error('Duplicate token digest');
        }

        history.set(data.tokenDigest, { ...data });
        return data;
      },
    },

    $transaction: async <T>(
      callback: (tx: unknown) => Promise<T>,
    ): Promise<T> => {
      const previous = transactionTail;
      let release!: () => void;

      transactionTail = new Promise<void>((resolve) => {
        release = resolve;
      });

      await previous;

      const sessionSnapshot = new Map(
        Array.from(records, ([id, record]) => [
          id,
          { ...record, user: { ...record.user } },
        ]),
      );

      const historySnapshot = new Map(history);

      try {
        return await callback(prismaMock);
      } catch (error) {
        records.clear();

        for (const [id, record] of sessionSnapshot) {
          records.set(id, record);
        }

        history.clear();

        for (const [digest, record] of historySnapshot) {
          history.set(digest, record);
        }

        throw error;
      } finally {
        release();
      }
    },
  };

  const service = new AuthSessionService(
    prismaMock as unknown as PrismaService,
  );

  return {
    service,
    records,
    user,
    history,
    setHistoryFailure: (value: boolean) => {
      failHistoryWrite = value;
    },
  };
}

test('creates a hashed refresh session', async () => {
  const { service, records, user } = createFixture();

  const result = await service.createSession(user.id);
  const parsed = parseRefreshToken(result.refreshToken);

  assert.ok(parsed);

  const record = records.get(parsed.sessionId);

  assert.ok(record);
  assert.equal(record.userId, user.id);
  assert.notEqual(
    record.refreshTokenHash,
    result.refreshToken,
  );

  assert.equal(
    await argon2.verify(
      record.refreshTokenHash,
      result.refreshToken,
    ),
    true,
  );
});

test('rotates token and preserves session ID', async () => {
  const { service, user } = createFixture();

  const initial = await service.createSession(user.id);
  const rotated = await service.rotateSession(
    initial.refreshToken,
  );

  const before = parseRefreshToken(initial.refreshToken);
  const after = parseRefreshToken(rotated.refreshToken);

  assert.ok(before);
  assert.ok(after);

  assert.equal(before.sessionId, after.sessionId);
  assert.notEqual(
    initial.refreshToken,
    rotated.refreshToken,
  );
});

test('supports consecutive token rotations', async () => {
  const { service, user } = createFixture();

  const first = await service.createSession(user.id);
  const second = await service.rotateSession(
    first.refreshToken,
  );
  const third = await service.rotateSession(
    second.refreshToken,
  );

  assert.notEqual(
    second.refreshToken,
    third.refreshToken,
  );
});

test('rejects previously rotated tokens', async () => {
  const { service, user } = createFixture();

  const first = await service.createSession(user.id);

  await service.rotateSession(first.refreshToken);

  await assert.rejects(
    service.rotateSession(first.refreshToken),
    { status: 401 },
  );
});

test('rejects malformed refresh tokens', async () => {
  const { service } = createFixture();

  await assert.rejects(
    service.rotateSession('invalid'),
    { status: 401 },
  );
});

test('rejects inactive users', async () => {
  const { service, records, user } = createFixture();

  const initial = await service.createSession(user.id);
  const parsed = parseRefreshToken(initial.refreshToken);

  assert.ok(parsed);

  const record = records.get(parsed.sessionId);

  assert.ok(record);

  record.user.status = 'SUSPENDED';

  await assert.rejects(
    service.rotateSession(initial.refreshToken),
    { status: 401 },
  );
});

test('only one concurrent rotation succeeds', async () => {
  const { service, user } = createFixture();

  const initial = await service.createSession(user.id);

  const results = await Promise.allSettled([
    service.rotateSession(initial.refreshToken),
    service.rotateSession(initial.refreshToken),
  ]);

  const successful = results.filter(
    (result) => result.status === 'fulfilled',
  );

  const rejected = results.filter(
    (result) => result.status === 'rejected',
  );

  assert.equal(successful.length, 1);
  assert.equal(rejected.length, 1);
});

test('logout revokes the session', async () => {
  const { service, records, user } = createFixture();

  const initial = await service.createSession(user.id);
  const parsed = parseRefreshToken(initial.refreshToken);

  assert.ok(parsed);

  const result = await service.revokeSession(
    initial.refreshToken,
  );

  assert.equal(result.message, 'Logout successful');

  const record = records.get(parsed.sessionId);

  assert.ok(record);
  assert.ok(record.revokedAt);

  await assert.rejects(
    service.rotateSession(initial.refreshToken),
    { status: 401 },
  );
});

test('rejects repeated logout', async () => {
  const { service, user } = createFixture();

  const initial = await service.createSession(user.id);

  await service.revokeSession(initial.refreshToken);

  await assert.rejects(
    service.revokeSession(initial.refreshToken),
    { status: 401 },
  );
});

test('stores only the consumed token digest', async () => {
  const { service, user, history } = createFixture();

  const initial = await service.createSession(user.id);

  await service.rotateSession(initial.refreshToken);

  const digest = createHash('sha256')
    .update(initial.refreshToken, 'utf8')
    .digest('hex');

  assert.equal(history.size, 1);

  const entry = history.get(digest);

  assert.ok(entry);
  assert.equal(entry.sessionId, initial.sessionId);
  assert.equal(entry.tokenDigest.length, 64);
  assert.notEqual(entry.tokenDigest, initial.refreshToken);
});

test('known replay revokes the affected session', async () => {
  const { service, user, records } = createFixture();

  const first = await service.createSession(user.id);
  const second = await service.rotateSession(first.refreshToken);

  await assert.rejects(
    service.rotateSession(first.refreshToken),
    { status: 401 },
  );

  assert.ok(records.get(first.sessionId)?.revokedAt);

  await assert.rejects(
    service.rotateSession(second.refreshToken),
    { status: 401 },
  );
});

test('fabricated token does not revoke a valid session', async () => {
  const { service, user, records } = createFixture();

  const initial = await service.createSession(user.id);

  const fabricated = Buffer.from(
    `${initial.sessionId}.${randomBytes(32).toString('hex')}`,
    'utf8',
  ).toString('base64url');

  await assert.rejects(
    service.rotateSession(fabricated),
    { status: 401 },
  );

  assert.equal(
    records.get(initial.sessionId)?.revokedAt,
    null,
  );

  await service.rotateSession(initial.refreshToken);
});

test('replay does not revoke an independent session', async () => {
  const { service, user, records } = createFixture();

  const first = await service.createSession(user.id);
  const independent = await service.createSession(user.id);

  await service.rotateSession(first.refreshToken);

  await assert.rejects(
    service.rotateSession(first.refreshToken),
    { status: 401 },
  );

  assert.ok(records.get(first.sessionId)?.revokedAt);

  assert.equal(
    records.get(independent.sessionId)?.revokedAt,
    null,
  );

  await service.rotateSession(independent.refreshToken);
});

test('concurrent confirmed replay revokes the session', async () => {
  const { service, user, records, history } = createFixture();

  const initial = await service.createSession(user.id);

  const results = await Promise.allSettled([
    service.rotateSession(initial.refreshToken),
    service.rotateSession(initial.refreshToken),
  ]);

  assert.equal(
    results.filter((result) => result.status === 'fulfilled').length,
    1,
  );

  assert.equal(
    results.filter((result) => result.status === 'rejected').length,
    1,
  );

  assert.equal(history.size, 1);
  assert.ok(records.get(initial.sessionId)?.revokedAt);

  const winner = results.find(
    (result) => result.status === 'fulfilled',
  );

  assert.ok(winner);

  await assert.rejects(
    service.rotateSession(winner.value.refreshToken),
    { status: 401 },
  );
});

test('history write failure rolls back token rotation', async () => {
  const {
    service,
    user,
    records,
    history,
    setHistoryFailure,
  } = createFixture();

  const initial = await service.createSession(user.id);

  const before = records.get(initial.sessionId);

  assert.ok(before);

  const originalHash = before.refreshTokenHash;
  const originalExpiry = before.expiresAt.getTime();

  setHistoryFailure(true);

  await assert.rejects(
    service.rotateSession(initial.refreshToken),
    /Simulated history write failure/,
  );

  assert.equal(history.size, 0);

  const after = records.get(initial.sessionId);

  assert.ok(after);
  assert.equal(after.refreshTokenHash, originalHash);
  assert.equal(after.expiresAt.getTime(), originalExpiry);
  assert.equal(after.revokedAt, null);

  setHistoryFailure(false);

  await service.rotateSession(initial.refreshToken);

  assert.equal(history.size, 1);
});

test('consecutive rotations preserve consumed token history', async () => {
  const { service, user, history, records } = createFixture();

  const first = await service.createSession(user.id);
  const second = await service.rotateSession(first.refreshToken);
  const third = await service.rotateSession(second.refreshToken);

  assert.equal(history.size, 2);

  await assert.rejects(
    service.rotateSession(first.refreshToken),
    { status: 401 },
  );

  assert.ok(records.get(first.sessionId)?.revokedAt);

  await assert.rejects(
    service.rotateSession(third.refreshToken),
    { status: 401 },
  );
});

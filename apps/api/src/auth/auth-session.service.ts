import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  generateRefreshToken,
  parseRefreshToken,
} from './utils/refresh-token.util.js';

const REFRESH_TOKEN_LIFETIME_MS =
  7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthSessionService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async createSession(userId: string) {
    const generated = generateRefreshToken();

    const refreshTokenHash = await argon2.hash(
      generated.refreshToken,
    );

    const expiresAt = new Date(
      Date.now() + REFRESH_TOKEN_LIFETIME_MS,
    );

    await this.prisma.authSession.create({
      data: {
        id: generated.sessionId,
        userId,
        refreshTokenHash,
        expiresAt,
      },
    });

    return {
      sessionId: generated.sessionId,
      refreshToken: generated.refreshToken,
      refreshExpiresIn:
        REFRESH_TOKEN_LIFETIME_MS / 1000,
    };
  }

  private tokenDigest(token: string): string {
    return createHash('sha256')
      .update(token, 'utf8')
      .digest('hex');
  }

  private async revokeKnownReplay(
    sessionId: string,
    tokenDigest: string,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const consumed =
        await tx.authRefreshTokenHistory.findUnique({
          where: { tokenDigest },
          select: { sessionId: true },
        });

      if (!consumed || consumed.sessionId !== sessionId) {
        return;
      }

      await tx.authSession.updateMany({
        where: {
          id: sessionId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    });
  }

  async rotateSession(refreshToken: string) {
    const parsed = parseRefreshToken(refreshToken);

    if (!parsed) {
      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    const digest = this.tokenDigest(refreshToken);

    const session = await this.prisma.authSession.findUnique({
      where: {
        id: parsed.sessionId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            status: true,
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      session.user.status !== 'ACTIVE'
    ) {
      throw new UnauthorizedException(
        'Invalid or expired refresh token',
      );
    }

    const valid = await argon2.verify(
      session.refreshTokenHash,
      refreshToken,
    );

    if (!valid) {
      await this.revokeKnownReplay(
        session.id,
        digest,
      );

      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    const next = generateRefreshToken();
    const nextSecret = parseRefreshToken(next.refreshToken);

    if (!nextSecret) {
      throw new Error('Failed to generate refresh token');
    }

    const nextRefreshToken = Buffer.from(
      `${session.id}.${nextSecret.secret}`,
      'utf8',
    ).toString('base64url');

    const nextHash = await argon2.hash(nextRefreshToken);

    const rotated = await this.prisma.$transaction(
      async (tx) => {
        const now = new Date();

        const nextExpiry = new Date(
          now.getTime() + REFRESH_TOKEN_LIFETIME_MS,
        );

        const updated = await tx.authSession.updateMany({
          where: {
            id: session.id,
            refreshTokenHash: session.refreshTokenHash,
            revokedAt: null,
            expiresAt: {
              gt: now,
            },
            user: {
              status: 'ACTIVE',
            },
          },
          data: {
            refreshTokenHash: nextHash,
            expiresAt: nextExpiry,
          },
        });

        if (updated.count !== 1) {
          return false;
        }

        await tx.authRefreshTokenHistory.create({
          data: {
            sessionId: session.id,
            tokenDigest: digest,
            consumedAt: now,
            expiresAt: session.expiresAt,
          },
        });

        return true;
      },
    );

    if (!rotated) {
      await this.revokeKnownReplay(
        session.id,
        digest,
      );

      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    return {
      user: session.user,
      sessionId: session.id,
      refreshToken: nextRefreshToken,
      refreshExpiresIn:
        REFRESH_TOKEN_LIFETIME_MS / 1000,
    };
  }

  async revokeSession(
    refreshToken: string,
    userId?: string,
  ) {
    const parsed = parseRefreshToken(refreshToken);

    if (!parsed) {
      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    const session = await this.prisma.authSession.findUnique({
      where: {
        id: parsed.sessionId,
      },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      (userId && session.userId !== userId)
    ) {
      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    const valid = await argon2.verify(
      session.refreshTokenHash,
      refreshToken,
    );

    if (!valid) {
      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    const updated = await this.prisma.authSession.updateMany({
      where: {
        id: session.id,
        refreshTokenHash: session.refreshTokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (updated.count !== 1) {
      throw new UnauthorizedException(
        'Session already revoked or token rotated',
      );
    }

    return {
      message: 'Logout successful',
    };
  }
}
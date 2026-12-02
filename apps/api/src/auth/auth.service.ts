import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthSessionService } from './auth-session.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly sessions: AuthSessionService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim().toLowerCase();

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username },
        ],
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(
        'Email or username already registered',
      );
    }

    const passwordHash = await argon2.hash(dto.password);

    try {
      const user = await this.prisma.user.create({
        data: {
          email,
          username,
          passwordHash,
          firstName: dto.firstName,
          lastName: dto.lastName,
        },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          status: true,
          createdAt: true,
        },
      });

      return {
        message: 'Registration successful',
        user,
      };
    } catch (error: unknown) {
      if (
        error !== null &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email or username already registered',
        );
      }

      throw error;
    }
  }

  async login(dto: LoginDto) {
    const identifier = dto.identifier.trim().toLowerCase();

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { username: identifier },
        ],
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException(
        'Invalid credentials',
      );
    }

    const valid = await argon2.verify(
      user.passwordHash,
      dto.password,
    );

    if (!valid) {
      throw new UnauthorizedException(
        'Invalid credentials',
      );
    }

    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
      throw new InternalServerErrorException(
        'Authentication configuration unavailable',
      );
    }

    const session = await this.sessions.createSession(user.id);

    const accessToken = await this.jwt.signAsync(
      {
        sub: user.id,
        username: user.username,
        sid: session.sessionId,
        jti: randomUUID(),
      },
      {
        secret,
        algorithm: 'HS256',
        expiresIn: 900,
      },
    );


    return {
      tokenType: 'Bearer',
      accessToken,
      expiresIn: 900,
      refreshToken: session.refreshToken,
      refreshExpiresIn: session.refreshExpiresIn,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
      },
    };
  }

  async refresh(refreshToken: string) {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
      throw new InternalServerErrorException(
        'Authentication configuration unavailable',
      );
    }

    const rotated = await this.sessions.rotateSession(refreshToken);

    const accessToken = await this.jwt.signAsync(
      {
        sub: rotated.user.id,
        username: rotated.user.username,
        sid: rotated.sessionId,
        jti: randomUUID(),
      },
      {
        secret,
        algorithm: 'HS256',
        expiresIn: 900,
      },
    );

    return {
      tokenType: 'Bearer',
      accessToken,
      expiresIn: 900,
      refreshToken: rotated.refreshToken,
      refreshExpiresIn: rotated.refreshExpiresIn,
    };
  }

  async logout(refreshToken: string) {
    return this.sessions.revokeSession(refreshToken);
  }
}

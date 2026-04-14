import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { addDays } from '../utils/time.js';
import { prisma } from '../utils/prisma.js';
import { env } from '../config/env.js';

export class AuthService {
  async hashPassword(password: string) {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  async verifyPassword(hash: string, input: string) {
    return argon2.verify(hash, input);
  }

  async generateTokens(userId: string, role: string) {
    const accessToken = jwt.sign({ sub: userId, role }, env.JWT_ACCESS_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL });
    const refreshToken = jwt.sign({ sub: userId, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
      expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d`
    });

    await prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: await this.hashPassword(refreshToken),
        expiresAt: addDays(new Date(), env.REFRESH_TOKEN_TTL_DAYS)
      }
    });

    return { accessToken, refreshToken };
  }
}

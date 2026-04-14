import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { AuthService } from '../services/auth.service.js';
import { logger } from '../utils/logger.js';

const router = Router();
const authService = new AuthService();

const registerSchema = z.object({ email: z.string().email(), password: z.string().min(12) });

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return res.status(409).json({ message: 'User exists' });

  const passwordHash = await authService.hashPassword(parsed.data.password);
  const user = await prisma.user.create({ data: { email: parsed.data.email, passwordHash } });
  logger.info({ userId: user.id, action: 'register' }, 'User registered');
  res.status(201).json({ id: user.id, email: user.email });
});

router.post('/login', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  if (user.lockedUntil && user.lockedUntil > new Date()) return res.status(423).json({ message: 'Account locked' });

  const valid = await authService.verifyPassword(user.passwordHash, parsed.data.password);
  if (!valid) {
    const attempts = user.failedLoginAttempts + 1;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: attempts,
        lockedUntil: attempts >= 5 ? new Date(Date.now() + 10 * 60 * 1000) : null
      }
    });
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  await prisma.user.update({ where: { id: user.id }, data: { failedLoginAttempts: 0, lockedUntil: null } });
  const tokens = await authService.generateTokens(user.id, user.role);
  res.json(tokens);
});

export default router;

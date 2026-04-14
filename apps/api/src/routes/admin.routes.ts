import { Router } from 'express';
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js';
import { prisma } from '../utils/prisma.js';

const router = Router();

router.get('/users', requireAuth, requireRole(['owner', 'admin']), async (_req: AuthRequest, res) => {
  const users = await prisma.user.findMany({ select: { id: true, email: true, role: true, createdAt: true } });
  res.json(users);
});

router.get('/audit-logs', requireAuth, requireRole(['owner', 'admin']), async (_req: AuthRequest, res) => {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  res.json(logs);
});

export default router;

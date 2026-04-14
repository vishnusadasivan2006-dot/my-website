import { Router } from 'express';
import multer from 'multer';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { prisma } from '../utils/prisma.js';
import { queue } from '../workers/queue.js';

const router = Router();
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!['image/png', 'image/jpeg'].includes(file.mimetype)) return cb(new Error('Invalid MIME type'));
    cb(null, true);
  }
});

router.post('/upload', requireAuth, upload.array('wafers', 10), async (req: AuthRequest, res) => {
  const files = req.files as Express.Multer.File[];
  if (!files?.length) return res.status(400).json({ message: 'No files uploaded' });

  const jobs = await Promise.all(
    files.map(async (file) => {
      const job = await prisma.analysisJob.create({
        data: {
          userId: req.user!.id,
          inputImageKey: `local://${Date.now()}-${file.originalname}`,
          status: 'queued'
        }
      });
      await queue.add('analyze-wafer', { jobId: job.id });
      return job;
    })
  );

  return res.status(202).json({ jobs });
});

router.get('/history', requireAuth, async (req: AuthRequest, res) => {
  const jobs = await prisma.analysisJob.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' }, take: 100 });
  res.json(jobs);
});

export default router;

import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { prisma } from '../utils/prisma.js';
import { inferWafer } from '../services/ai-client.service.js';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });
export const queue = new Queue('wafer-analysis', { connection });

new Worker(
  'wafer-analysis',
  async (job) => {
    if (job.name !== 'analyze-wafer') return;
    const dbJob = await prisma.analysisJob.findUnique({ where: { id: job.data.jobId } });
    if (!dbJob) return;

    await prisma.analysisJob.update({ where: { id: dbJob.id }, data: { status: 'processing' } });
    const result = await inferWafer(dbJob.inputImageKey);

    await prisma.analysisJob.update({
      where: { id: dbJob.id },
      data: {
        status: result.humanReview ? 'review_required' : 'completed',
        defectClass: result.defectClass,
        confidence: result.confidence,
        modelVersion: result.modelVersion,
        inferenceLatency: result.inferenceLatency,
        humanReview: result.humanReview
      }
    });
  },
  { connection }
);

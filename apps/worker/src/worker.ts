import { Worker, Queue, QueueEvents } from 'bullmq';
import { config } from 'dotenv';
import Redis from 'ioredis';
import winston from 'winston';

// Load environment variables
config();

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/worker.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Redis connection
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 3,
  retryDelayOnFailure: 1000
});

// Import job handlers
import { handleResearchJob } from './jobs/researchJob';
import { handleOutlineJob } from './jobs/outlineJob';
import { handleArticleJob } from './jobs/articleJob';
import { handleImageJob } from './jobs/imageJob';
import { handlePublishJob } from './jobs/publishJob';

// Define job queues
const queues = {
  research: new Queue('research', { connection: redis }),
  outline: new Queue('outline', { connection: redis }),
  article: new Queue('article', { connection: redis }),
  image: new Queue('image', { connection: redis }),
  publish: new Queue('publish', { connection: redis })
};

// Define workers
const workers = {
  research: new Worker('research', handleResearchJob, {
    connection: redis,
    concurrency: 2,
    limiter: {
      max: 10,
      duration: 60000 // 10 jobs per minute
    }
  }),
  
  outline: new Worker('outline', handleOutlineJob, {
    connection: redis,
    concurrency: 1,
    limiter: {
      max: 5,
      duration: 60000 // 5 jobs per minute
    }
  }),
  
  article: new Worker('article', handleArticleJob, {
    connection: redis,
    concurrency: 1,
    limiter: {
      max: 3,
      duration: 60000 // 3 jobs per minute (AI rate limits)
    }
  }),
  
  image: new Worker('image', handleImageJob, {
    connection: redis,
    concurrency: 1,
    limiter: {
      max: 2,
      duration: 60000 // 2 jobs per minute (HuggingFace limits)
    }
  }),
  
  publish: new Worker('publish', handlePublishJob, {
    connection: redis,
    concurrency: 1
  })
};

// Queue events for monitoring
const queueEvents = Object.keys(queues).reduce((events, queueName) => {
  events[queueName] = new QueueEvents(queueName, { connection: redis });
  return events;
}, {} as Record<string, QueueEvents>);

// Event handlers
Object.entries(workers).forEach(([queueName, worker]) => {
  worker.on('completed', (job) => {
    logger.info(`✅ ${queueName} job ${job.id} completed`, {
      jobId: job.id,
      queue: queueName,
      duration: job.processedOn ? Date.now() - job.processedOn : 0,
      data: job.data
    });
  });

  worker.on('failed', (job, err) => {
    logger.error(`❌ ${queueName} job ${job?.id} failed:`, {
      jobId: job?.id,
      queue: queueName,
      error: err.message,
      stack: err.stack,
      data: job?.data,
      failedReason: job?.failedReason,
      attemptsMade: job?.attemptsMade
    });
  });

  worker.on('progress', (job, progress) => {
    logger.info(`⏳ ${queueName} job ${job.id} progress: ${progress}%`, {
      jobId: job.id,
      queue: queueName,
      progress
    });
  });

  worker.on('stalled', (jobId) => {
    logger.warn(`⚠️ ${queueName} job ${jobId} stalled`, {
      jobId,
      queue: queueName
    });
  });
});

// Queue event handlers
Object.entries(queueEvents).forEach(([queueName, events]) => {
  events.on('waiting', ({ jobId }) => {
    logger.info(`⏸️ Job ${jobId} is waiting in ${queueName} queue`);
  });

  events.on('active', ({ jobId, prev }) => {
    logger.info(`▶️ Job ${jobId} is now active in ${queueName} queue`);
  });

  events.on('removed', ({ jobId, prev }) => {
    logger.info(`🗑️ Job ${jobId} removed from ${queueName} queue`);
  });
});

// Master orchestration function
export async function startContentResearch(projectData: {
  projectId: number;
  seedKeyword: string;
  tone: string;
  targetWordCount: number;
}) {
  logger.info(`🚀 Starting content research workflow for project ${projectData.projectId}`);

  try {
    // Step 1: Research (keywords + sources + questions)
    const researchJob = await queues.research.add('research', {
      projectId: projectData.projectId,
      seedKeyword: projectData.seedKeyword,
      step: 'research'
    }, {
      removeOnComplete: 10,
      removeOnFail: 5,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000
      }
    });

    // Step 2: Generate outline (waits for research to complete)
    const outlineJob = await queues.outline.add('outline', {
      projectId: projectData.projectId,
      tone: projectData.tone,
      step: 'outline'
    }, {
      delay: 5000, // Small delay to ensure research completes
      removeOnComplete: 10,
      removeOnFail: 5,
      attempts: 2
    });

    // Step 3: Generate article (waits for outline approval)
    // This will be triggered manually after outline approval

    logger.info(`📋 Workflow initiated: Research Job ${researchJob.id}, Outline Job ${outlineJob.id}`);
    
    return {
      researchJobId: researchJob.id,
      outlineJobId: outlineJob.id
    };

  } catch (error) {
    logger.error('❌ Failed to start content research workflow:', error);
    throw error;
  }
}

// Continue workflow after outline approval
export async function continueWithArticleGeneration(data: {
  projectId: number;
  outlineId: number;
  tone: string;
  targetWordCount: number;
  selectedTitle: string;
}) {
  logger.info(`📝 Continuing workflow with article generation for project ${data.projectId}`);

  try {
    // Step 3: Generate article
    const articleJob = await queues.article.add('article', data, {
      removeOnComplete: 10,
      removeOnFail: 5,
      attempts: 2,
      backoff: {
        type: 'exponential',
        delay: 3000
      }
    });

    // Step 4: Generate image (parallel with article)
    const imageJob = await queues.image.add('image', {
      projectId: data.projectId,
      articleTitle: data.selectedTitle
    }, {
      removeOnComplete: 10,
      removeOnFail: 5,
      attempts: 3,
      delay: 2000 // Small delay to let article job start first
    });

    logger.info(`🖼️ Article and Image jobs queued: Article Job ${articleJob.id}, Image Job ${imageJob.id}`);
    
    return {
      articleJobId: articleJob.id,
      imageJobId: imageJob.id
    };

  } catch (error) {
    logger.error('❌ Failed to continue with article generation:', error);
    throw error;
  }
}

// Final publishing workflow
export async function publishToWordPress(data: {
  projectId: number;
  articleId: number;
  imageId: number;
  publishStatus: 'draft' | 'publish';
}) {
  logger.info(`📤 Publishing to WordPress for project ${data.projectId}`);

  try {
    const publishJob = await queues.publish.add('publish', data, {
      removeOnComplete: 5,
      removeOnFail: 3,
      attempts: 2
    });

    logger.info(`📤 Publish job queued: ${publishJob.id}`);
    return { publishJobId: publishJob.id };

  } catch (error) {
    logger.error('❌ Failed to queue publish job:', error);
    throw error;
  }
}

// Health check function
export async function getWorkflowStatus() {
  const status: any = {};

  for (const [queueName, queue] of Object.entries(queues)) {
    const waiting = await queue.getWaiting();
    const active = await queue.getActive();
    const completed = await queue.getCompleted();
    const failed = await queue.getFailed();

    status[queueName] = {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length
    };
  }

  return status;
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('🛑 Shutting down workers gracefully...');
  
  await Promise.all(Object.values(workers).map(worker => worker.close()));
  await Promise.all(Object.values(queues).map(queue => queue.close()));
  await redis.disconnect();
  
  logger.info('✅ All workers shut down successfully');
  process.exit(0);
});

// Error handling
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start the worker
logger.info('🔧 Content Machine Worker started');
logger.info(`📊 Queues: ${Object.keys(queues).join(', ')}`);
logger.info(`⚡ Redis: ${process.env.REDIS_URL || 'redis://localhost:6379'}`);

// Export for API integration
export { queues, workers, queueEvents };
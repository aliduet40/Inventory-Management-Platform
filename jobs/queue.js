import { Queue } from 'bullmq';
import config from '../config/index.js';
import redis from '../config/redis.js';

export const orderQueue = new Queue('orderQueue', {
  connection: { url: config.redisUrl },
  prefix: config.bullPrefix
});

export const addOrderToQueue = async (jobPayload) => {
  await orderQueue.add('generateInvoice', jobPayload, { removeOnComplete: true, attempts: 3 });
};

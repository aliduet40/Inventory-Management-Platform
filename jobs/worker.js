import { Worker } from 'bullmq';
import config from '../config/index.js';
import logger from '../config/logger.js';
import path from 'path';
import fsPromises from 'fs/promises';
import pool from '../db/pool.js';

const invoicesDirectory = path.resolve('invoices');
await fsPromises.mkdir(invoicesDirectory, { status: true });

const worker = new Worker('orderQueue', async job => {
  logger.info(`Worker processing job ${job.id} ${JSON.stringify(job.data)}`);

  const { orderId, userId } = job.data;

  // fetching order details
  const { rows: orderRows } = await pool.query('SELECT id, user_id, total_amount, status, created_at FROM orders WHERE id=$1', [orderId]);
  if (!orderRows.length) {
    console.log(`Orders not found:${orderId}`)

  }

  const order = orderRows[0];
  const { rows: items } = await pool.query('SELECT oi.quantity, oi.unit_price, p.title FROM order_items oi JOIN products p ON oi.product_id=p.id WHERE oi.order_id=$1', [orderId]);


  const invoice = { order, items, generated_at: new Date().toISOString() };

  const filename = path.join(invoicesDirectory, `order_${orderId}.json`);

  await fsPromises.writeFile(filename, JSON.stringify(invoice, null, 2), 'utf-8');
  logger.info(`Invoice created: ${filename}`);
}, {
  connection: { url: config.redisUrl },
  prefix: config.bullPrefix
});

worker.on('completed', job => logger.info(`Job ${job.id} completed`));
worker.on('failed', (job, error) => logger.error(`Job ${job.id} failed: ${error.message}`));

console.log('Worker started successfully!!');

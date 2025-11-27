import { createClient } from 'redis';
import config from './index.js';

const redis = createClient({ url: config.redisUrl });
redis.on('error', (err) => console.error('Redis Client Error', err));
await redis.connect().catch(err => {
  console.error('Redis connect failed', err);
  process.exit(1);
});

export default redis;

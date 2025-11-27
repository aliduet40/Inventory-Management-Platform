import app from './app.js';
import config from './config/index.js'; // load index file from config
import logger from './config/logger.js'; // load logger file from config
import './config/redis.js'; // load redis file from config
import './jobs/queue.js';   // init queue
const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`Server at running on port ${PORT}`);
  console.log(`Server at running on port http://localhost://${PORT}`);
});

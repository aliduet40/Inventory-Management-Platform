import logger from '../config/logger.js';

export default (error, req, resp, next) => {
  logger.error(error.stack || err.message || err);
  resp.status(error.status || 500).json({ message: err.message || 'Internal Server Error' });
};

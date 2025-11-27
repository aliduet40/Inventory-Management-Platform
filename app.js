import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import config from './config/index.js';
import logger from './config/logger.js';
import authRoutes from './routes/auth.js';
import productsRoutes from './routes/products.js';
import ordersRoutes from './routes/orders.js';
import errorHandler from './middlewares/errorHandler.js';
import swaggerUi from 'swagger-ui-express';
// import swaggerDocument from './src/swagger.json' assert { type: 'json' };
const swaggerDocument = await import('./src/swagger.json', { assert: { type: 'json' } }).then(model => model.default);

const app = express(); // create express object
app.use(helmet());
app.use(cors());
app.use(express.json()); // convert req body into JSON format

// rate limiter for auth/login
const authLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  message: 'Too huge requests, try later.Please try again'
});

app.use('/auth', authLimiter);
app.use('/auth', authRoutes);
app.use('/products', productsRoutes);// craete  products routes 
app.use('/orders', ordersRoutes); // create orders routes
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/system-info', async (req, res, next) => {
  import('./controllers/systemController.js').then(m => m.default(req, res, next));
});

app.use(errorHandler);

export default app;

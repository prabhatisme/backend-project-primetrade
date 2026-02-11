import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import hpp from 'hpp';
import swaggerUi from 'swagger-ui-express';
import v1Routes from './routes/v1/index.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { swaggerSpec } from './docs/swagger.js';

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.frontendOrigin,
    credentials: true
  })
);
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 250 }));
app.use(hpp());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(morgan('dev'));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Scalable REST API',
    docs: '/api-docs',
    version: '/api/v1'
  });
});

app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

app.use('/api/v1', v1Routes);
app.use(notFoundHandler);
app.use(errorHandler);

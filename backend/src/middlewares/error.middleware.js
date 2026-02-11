import { env } from '../config/env.js';

export const notFoundHandler = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const body = {
    success: false,
    message: err.message || 'Internal server error'
  };

  if (err.details) body.details = err.details;
  if (env.nodeEnv !== 'production' && err.stack) body.stack = err.stack;

  res.status(statusCode).json(body);
};

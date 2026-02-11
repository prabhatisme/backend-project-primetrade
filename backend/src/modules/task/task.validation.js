import { body, param, query } from 'express-validator';

export const createTaskValidation = [
  body('title').trim().isLength({ min: 1, max: 120 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('status').optional().isIn(['pending', 'in_progress', 'done'])
];

export const updateTaskValidation = [
  param('id').isMongoId(),
  body('title').optional().trim().isLength({ min: 1, max: 120 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('status').optional().isIn(['pending', 'in_progress', 'done'])
];

export const taskIdValidation = [param('id').isMongoId()];

export const listTaskValidation = [
  query('status').optional().isIn(['pending', 'in_progress', 'done']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
];

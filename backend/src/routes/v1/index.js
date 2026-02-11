import { Router } from 'express';
import authRoutes from '../../modules/auth/auth.routes.js';
import taskRoutes from '../../modules/task/task.routes.js';
import userRoutes from '../../modules/user/user.routes.js';

const router = Router();

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Check API health status
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResponse'
 */
router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'API v1 is healthy' });
});

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/users', userRoutes);

export default router;

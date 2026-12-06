import { Router } from 'express';
import { Pool } from 'pg';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { authenticate, AuthRequest } from '../../middleware/auth.middleware';

export const authRoutes = (pool: Pool) => {
  const router = Router();
  const authService = new AuthService(pool);
  const authController = new AuthController(authService);

  /**
   * @openapi
   * /api/auth/register:
   *   post:
   *     tags:
   *       - Auth
   *     summary: Register a new user
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *               firstName:
   *                 type: string
   *               lastName:
   *                 type: string
   *               role:
   *                 type: string
   *     responses:
   *       201:
   *         description: User created successfully
   */
  router.post('/register', authController.register);

  /**
   * @openapi
   * /api/auth/login:
   *   post:
   *     tags:
   *       - Auth
   *     summary: Login user
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: Login successful
   */
  router.post('/login', authController.login);

  /**
   * @openapi
   * /api/auth/me:
   *   get:
   *     tags:
   *       - Auth
   *     summary: Get current user details
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: User details fetched
   */
  router.get('/me', authenticate, async (req: AuthRequest, res) => {
    try {
      const query = 'SELECT id, email, first_name, last_name, role FROM users WHERE id = $1';
      const result = await pool.query(query, [req.user?.userId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }
      
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
};
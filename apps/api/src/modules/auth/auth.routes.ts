import { Router } from 'express';
import { Pool } from 'pg';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { authenticate, AuthRequest } from '../../middleware/auth.middleware';

export const authRoutes = (pool: Pool) => {
  const router = Router();
  const authService = new AuthService(pool);
  const authController = new AuthController(authService);

  router.post('/register', authController.register);
  router.post('/login', authController.login);

  // Protected Route (Test karne ke liye)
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
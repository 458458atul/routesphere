import { Router } from 'express';
import { Pool } from 'pg';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

export const authRoutes = (pool: Pool) => {
  const router = Router();
  const authService = new AuthService(pool);
  const authController = new AuthController(authService);

  router.post('/register', authController.register);
  router.post('/login', authController.login);

  return router;
};
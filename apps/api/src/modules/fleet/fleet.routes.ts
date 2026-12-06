import { Router } from 'express';
import { Pool } from 'pg';
import { authenticate } from '../../middleware/auth.middleware';

export const fleetRoutes = (pool: Pool) => {
  const router = Router();
  router.use(authenticate);

  // Get all vehicles
  router.get('/vehicles', async (req, res) => {
    try {
      const result = await pool.query('SELECT id, license_plate, make, model, status FROM vehicles');
      res.status(200).json({ success: true, data: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get all drivers (users with role 'driver')
  router.get('/drivers', async (req, res) => {
    try {
      const result = await pool.query("SELECT id, first_name, last_name, email FROM users WHERE role = 'driver'");
      res.status(200).json({ success: true, data: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
};
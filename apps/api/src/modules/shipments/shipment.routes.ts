import { Router } from 'express';
import { Pool } from 'pg';
import { ShipmentService } from './shipment.service';
import { ShipmentController } from './shipment.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const shipmentRoutes = (pool: Pool) => {
  const router = Router();
  const shipmentService = new ShipmentService(pool);
  const shipmentController = new ShipmentController(shipmentService);

  router.use(authenticate); // Sabhi routes protected hain

  router.post('/', shipmentController.create);
  router.get('/', shipmentController.getAll);
  router.patch('/:id/assign', shipmentController.assign);
  
  // NAYA CODE
  router.patch('/:id/status', shipmentController.updateStatus);
  router.post('/detect-delays', shipmentController.triggerDelayCheck);

  return router;
};
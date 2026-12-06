import { Router } from 'express';
import { Pool } from 'pg';
import { ShipmentService } from './shipment.service';
import { ShipmentController } from './shipment.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const shipmentRoutes = (pool: Pool) => {
  const router = Router();
  const shipmentService = new ShipmentService(pool);
  const shipmentController = new ShipmentController(shipmentService);

  router.use(authenticate);

  /**
   * @openapi
   * /api/shipments:
   *   post:
   *     tags:
   *       - Shipments
   *     summary: Create a new shipment
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       201:
   *         description: Shipment created
   */
  router.post('/', shipmentController.create);

  /**
   * @openapi
   * /api/shipments:
   *   get:
   *     tags:
   *       - Shipments
   *     summary: Get all shipments (based on role)
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of shipments
   */
  router.get('/', shipmentController.getAll);

  /**
   * @openapi
   * /api/shipments/{id}/assign:
   *   patch:
   *     tags:
   *       - Shipments
   *     summary: Assign vehicle and driver to a shipment
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Shipment assigned
   */
  router.patch('/:id/assign', shipmentController.assign);
  
  /**
   * @openapi
   * /api/shipments/{id}/status:
   *   patch:
   *     tags:
   *       - Shipments
   *     summary: Update shipment status
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Status updated
   */
  router.patch('/:id/status', shipmentController.updateStatus);

  /**
   * @openapi
   * /api/shipments/detect-delays:
   *   post:
   *     tags:
   *       - Shipments
   *     summary: Detect delayed shipments
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Delayed shipments marked
   */
  router.post('/detect-delays', shipmentController.triggerDelayCheck);

  return router;
};
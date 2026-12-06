import { Response } from 'express';
import { ShipmentService } from './shipment.service';
import { AuthRequest } from '../../middleware/auth.middleware';

export class ShipmentController {
  constructor(private shipmentService: ShipmentService) {}

  create = async (req: AuthRequest, res: Response) => {
    try {
      // Dispatcher ya Admin hi shipment bana sakte hain
      if (req.user?.role !== 'admin' && req.user?.role !== 'dispatcher') {
        return res.status(403).json({ success: false, error: 'Only dispatchers can create shipments' });
      }
      
      const shipment = await this.shipmentService.createShipment(req.body);
      res.status(201).json({ success: true, data: shipment });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  };

  getAll = async (req: AuthRequest, res: Response) => {
    try {
      const shipments = await this.shipmentService.getShipments(req.user!.role, req.user!.userId);
      res.status(200).json({ success: true, data: shipments });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  assign = async (req: AuthRequest, res: Response) => {
    try {
      if (req.user?.role !== 'admin' && req.user?.role !== 'dispatcher') {
        return res.status(403).json({ success: false, error: 'Unauthorized' });
      }

      const { id } = req.params;
      const { vehicleId, driverId } = req.body;
      const shipment = await this.shipmentService.assignShipment(id as string, vehicleId, driverId);
      res.status(200).json({ success: true, data: shipment });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  };
}
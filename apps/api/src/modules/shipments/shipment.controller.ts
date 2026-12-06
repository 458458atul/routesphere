import { Response } from 'express';
import { ShipmentService } from './shipment.service';
import { AuthRequest } from '../../middleware/auth.middleware';

export class ShipmentController {
  constructor(private shipmentService: ShipmentService) {}

  create = async (req: AuthRequest, res: Response) => {
    try {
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

  // NAYA CODE
  updateStatus = async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const allowedRoles = ['admin', 'dispatcher', 'driver'];
      if (!allowedRoles.includes(req.user!.role)) {
        return res.status(403).json({ success: false, error: 'Unauthorized to update status' });
      }

      const shipment = await this.shipmentService.updateStatus(id as string, status, req.user!.role);
      res.status(200).json({ success: true, data: shipment });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  };

  triggerDelayCheck = async (req: AuthRequest, res: Response) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'Admin only' });
      }
      const delayed = await this.shipmentService.detectDelayedShipments();
      res.status(200).json({ success: true, data: delayed, message: `Marked ${delayed.length} shipments as delayed` });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };
}
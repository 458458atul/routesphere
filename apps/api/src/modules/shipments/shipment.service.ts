import { Pool } from 'pg';

export class ShipmentService {
  constructor(private pool: Pool) {}

  async createShipment(data: any) {
    const { trackingNumber, customerId, totalWeightKg, stops } = data;
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN'); // Start Transaction

      // 1. Create Shipment
      const shipmentQuery = `
        INSERT INTO shipments (tracking_number, customer_id, total_weight_kg)
        VALUES ($1, $2, $3) RETURNING *
      `;
      const shipmentRes = await client.query(shipmentQuery, [trackingNumber, customerId, totalWeightKg]);
      const shipment = shipmentRes.rows[0];

      // 2. Insert Stops
      for (const stop of stops) {
        const stopQuery = `
          INSERT INTO shipment_stops (shipment_id, sequence, address, latitude, longitude)
          VALUES ($1, $2, $3, $4, $5)
        `;
        await client.query(stopQuery, [
          shipment.id, 
          stop.sequence, 
          stop.address, 
          stop.latitude, 
          stop.longitude
        ]);
      }

      await client.query('COMMIT'); // Commit Transaction
      return shipment;
    } catch (error) {
      await client.query('ROLLBACK'); // Rollback on error
      throw error;
    } finally {
      client.release();
    }
  }

  async getShipments(role: string, userId: string) {
    let query = `
      SELECT s.*, u.first_name as customer_name 
      FROM shipments s
      JOIN users u ON s.customer_id = u.id
    `;
    const values: any[] = [];

    // Assessment 04: Resource Level Authorization
    if (role === 'customer') {
      query += ` WHERE s.customer_id = $1`;
      values.push(userId);
    } else if (role === 'driver') {
      query += ` WHERE s.driver_id = $1`;
      values.push(userId);
    }
    
    query += ` ORDER BY s.created_at DESC`;

    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async assignShipment(shipmentId: string, vehicleId: string, driverId: string) {
    const query = `
      UPDATE shipments 
      SET vehicle_id = $1, driver_id = $2, status = 'assigned', updated_at = NOW()
      WHERE id = $3 RETURNING *
    `;
    const result = await this.pool.query(query, [vehicleId, driverId, shipmentId]);
    return result.rows[0];
  }

  // NAYA CODE (Status & Delays)
  async updateStatus(shipmentId: string, newStatus: string, role: string) {
    const allowedTransitions: Record<string, string[]> = {
      'pending': ['assigned', 'failed'],
      'assigned': ['in_transit', 'failed'],
      'in_transit': ['delivered', 'delayed', 'failed'],
      'delayed': ['in_transit', 'delivered', 'failed'],
      'delivered': [], // Final state
      'failed': []     // Final state
    };

    const currentRes = await this.pool.query('SELECT status FROM shipments WHERE id = $1', [shipmentId]);
    if (currentRes.rows.length === 0) throw new Error('Shipment not found');
    
    const currentStatus = currentRes.rows[0].status;

    // Check if transition is valid
    if (!allowedTransitions[currentStatus] || !allowedTransitions[currentStatus].includes(newStatus)) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }

    const query = `
      UPDATE shipments 
      SET status = $1, updated_at = NOW() 
      WHERE id = $2 RETURNING *
    `;
    const result = await this.pool.query(query, [newStatus, shipmentId]);
    return result.rows[0];
  }

  async detectDelayedShipments() {
    // Agar koi shipment 'in_transit' hai aur uski updated_at 24 ghante se purani hai, toh usko delayed mark karo
    const query = `
      UPDATE shipments 
      SET status = 'delayed' 
      WHERE status = 'in_transit' 
      AND updated_at < NOW() - INTERVAL '24 hours'
      RETURNING id, tracking_number;
    `;
    const result = await this.pool.query(query);
    return result.rows;
  }
}
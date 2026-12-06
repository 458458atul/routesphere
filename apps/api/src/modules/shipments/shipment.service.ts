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
}
/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  // 1. Table to store EVERY GPS event (history)
  pgm.createTable('gps_events', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    vehicle_id: { type: 'uuid', notNull: true, references: 'vehicles', onDelete: 'CASCADE' },
    driver_id: { type: 'uuid', references: 'users', onDelete: 'SET NULL' },
    shipment_id: { type: 'uuid', references: 'shipments', onDelete: 'SET NULL' },
    latitude: { type: 'numeric(10,7)', notNull: true },
    longitude: { type: 'numeric(10,7)', notNull: true },
    speed_kmh: { type: 'numeric' },
    recorded_at: { type: 'timestamp', notNull: true }, // When it actually happened on device
    received_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') }, // When server got it
    event_id: { type: 'varchar(100)', notNull: true, unique: true }, // For idempotency (prevent duplicates)
  });

  // 2. Projection Table for LATEST position (Fast retrieval)
  pgm.createTable('latest_positions', {
    vehicle_id: { type: 'uuid', primaryKey: true, references: 'vehicles', onDelete: 'CASCADE' },
    latitude: { type: 'numeric(10,7)', notNull: true },
    longitude: { type: 'numeric(10,7)', notNull: true },
    speed_kmh: { type: 'numeric' },
    recorded_at: { type: 'timestamp', notNull: true }, // Time of the latest event
    updated_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
  });

  // Indexes for performance
  pgm.createIndex('gps_events', 'vehicle_id');
  pgm.createIndex('gps_events', ['vehicle_id', 'recorded_at']);
};

exports.down = (pgm) => {
  pgm.dropTable('latest_positions');
  pgm.dropTable('gps_events');
};
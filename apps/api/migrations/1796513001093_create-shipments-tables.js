/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createType('shipment_status', ['pending', 'assigned', 'in_transit', 'delivered', 'failed', 'delayed']);

  pgm.createTable('shipments', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    tracking_number: { type: 'varchar(50)', notNull: true, unique: true },
    customer_id: { type: 'uuid', notNull: true, references: 'users', onDelete: 'CASCADE' },
    vehicle_id: { type: 'uuid', references: 'vehicles', onDelete: 'SET NULL' }, 
    driver_id: { type: 'uuid', references: 'users', onDelete: 'SET NULL' },     
    status: { type: 'shipment_status', notNull: true, default: 'pending' },
    total_weight_kg: { type: 'numeric', notNull: true },
    created_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
  });

  pgm.createTable('shipment_stops', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    shipment_id: { type: 'uuid', notNull: true, references: 'shipments', onDelete: 'CASCADE' },
    sequence: { type: 'integer', notNull: true },
    address: { type: 'text', notNull: true },
    latitude: { type: 'numeric(10,7)', notNull: true },
    longitude: { type: 'numeric(10,7)', notNull: true },
    window_start: { type: 'timestamp' },
    window_end: { type: 'timestamp' },
    status: { type: 'varchar(50)', notNull: true, default: 'pending' },
    created_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
  });

  pgm.createIndex('shipments', 'tracking_number');
  pgm.createIndex('shipments', 'customer_id');
  pgm.createIndex('shipment_stops', 'shipment_id');
};

exports.down = (pgm) => {
  pgm.dropTable('shipment_stops');
  pgm.dropTable('shipments');
  pgm.dropType('shipment_status');
};
/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createType('vehicle_status', ['available', 'in_transit', 'maintenance', 'out_of_service']);

  pgm.createTable('vehicles', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    license_plate: { type: 'varchar(20)', notNull: true, unique: true },
    make: { type: 'varchar(50)', notNull: true },
    model: { type: 'varchar(50)', notNull: true },
    capacity_kg: { type: 'numeric', notNull: true },
    capacity_volume_m3: { type: 'numeric', notNull: true },
    status: { type: 'vehicle_status', notNull: true, default: 'available' },
    created_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('vehicles');
  pgm.dropType('vehicle_status');
};
/* eslint-disable no-unused-vars */
export const shorthands = undefined;

export async function up(pgm) {
  // Users table
  pgm.createTable('users', {
    id: 'id',
    name: { type: 'varchar(255)', notNull: true },
    email: { type: 'varchar(200)', notNull: true, unique: true },
    password: { type: 'text', notNull: true },
    role: { type: 'varchar(100)', notNull: true, default: 'user' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }
  });

  // Products table
  pgm.createTable('products', {
    id: 'id',
    title: { type: 'varchar(255)', notNull: true },
    description: { type: 'text' },
    price: { type: 'int', notNull: true },
    stock: { type: 'int', notNull: true, default: 0 },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }
  });

  // Orders table
  pgm.createTable('orders', {
    id: 'id',
    user_id: { type: 'int', references: '"users"', onDelete: 'SET NULL' },
    total_amount: { type: 'int', notNull: true },
    status: { type: 'varchar(50)', notNull: true, default: 'pending' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }
  });

  // Order items table
  pgm.createTable('order_items', {
    id: 'id',
    order_id: { type: 'int', references: '"orders"', onDelete: 'CASCADE' },
    product_id: { type: 'int', references: '"products"', onDelete: 'RESTRICT' },
    quantity: { type: 'int', notNull: true },
    unit_price: { type: 'int' }
  });

  // Audit log table
  pgm.createTable('audit_log', {
    id: 'id',
    user_id: { type: 'int' },
    action: { type: 'varchar(50)' },
    resource: { type: 'varchar(200)' },
    payload: { type: 'jsonb' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }
  });
}

export async function down(pg) {
  pg.dropTable('audit_log');
  pg.dropTable('order_items');
  pg.dropTable('orders');
  pg.dropTable('products');
  pg.dropTable('users');
}

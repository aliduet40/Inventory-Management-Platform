import pool from '../db/pool.js';
import { addOrderToQueue } from '../jobs/queue.js';

export const createOrder = async (req, res, next) => {
  const userId = req.user.id;
  const { items } = req.body;
  if (!items || !Array.isArray(items) || !items.length) return res.status(400).json({ message: 'No items' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let total = 0;
    for (const it of items) {
      const { rows } = await client.query('SELECT id, price, stock FROM products WHERE id=$1 FOR UPDATE', [it.productId]);
      if (!rows.length) throw { status: 400, message: `Product ${it.productId} not found` };
      const prod = rows[0];
      if (prod.stock < it.quantity) throw { status: 400, message: `Insufficient stock for product ${it.productId}` };
      total += prod.price * it.quantity;
    }

    const order_result = await client.query('INSERT INTO orders (user_id, total_amount, status) VALUES ($1,$2,$3) RETURNING id, created_at', [userId, total, 'pending']);
    const orderId = order_result.rows[0].id;

    for (const it of items) {
      const { rows } = await client.query('SELECT price FROM products WHERE id=$1', [it.productId]);
      const price = rows[0].price;
      await client.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,$3,$4)', [orderId, it.productId, it.quantity, price]);

      // deduct stock
      await client.query('UPDATE products SET stock = stock - $1 WHERE id=$2', [it.quantity, it.productId]);
    }

    await client.query('COMMIT');

    // push job to queue
    await addOrderToQueue({ orderId, userId, timestamp: new Date().toISOString() });

    res.status(201).json({ orderId });
  } catch (err) {
    await client.query('ROLLBACK').catch(()=>{});
    next(err);
  } finally {
    client.release();
  }
};

export const myOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { rows } = await pool.query('SELECT id, total_amount, status, created_at FROM orders WHERE user_id=$1 ORDER BY created_at DESC', [userId]);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

export const getOrder = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { rows } = await pool.query('SELECT id, user_id, total_amount, status, created_at FROM orders WHERE id=$1', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Order not found!!' });
    const order = rows[0];
    const { rows: items } = await pool.query('SELECT product_id, quantity, unit_price FROM order_items WHERE order_id=$1', [id]);
    order.items = items;
    res.json(order);
  } catch (err) {
    next(err);
  }
};

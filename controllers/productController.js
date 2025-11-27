import pool from '../db/pool.js';
import redis from '../config/redis.js';
import logger from '../config/logger.js';

const CACHE_KEY_PRODUCTS = 'products:all';

export const listProducts = async (req, res, next) => {
  try {
    // support page, limit, minPrice, maxPrice, search
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const minPrice = req.query.minPrice ? parseInt(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? parseInt(req.query.maxPrice) : null;
    const search = req.query.search ? `%${req.query.search}%` : null;

    // attempt redis cache (store raw JSON for simple filters only)
    const cache = await redis.get(CACHE_KEY_PRODUCTS);
    if (cache) {
      // optionally apply filtering on server side for demo; or keep cache per query
      const data = JSON.parse(cache);

      // navigation pagination & filtering here
      let filter_data = data;
      if (minPrice !== null) filter_data = filter_data.filter(p => p.price >= minPrice);
      if (maxPrice !== null) filter_data = filter_data.filter(p => p.price <= maxPrice);
      if (search) filter_data = filter_data.filter(p => p.title.toLowerCase().includes(req.query.search.toLowerCase()));
      const paged = filter_data.slice(offset, offset + limit);
      return res.json({ page, limit, total: filter_data.length, items: paged });
    }

    // if no cache: query Databse
    const q = `SELECT id, title, description, price, stock, created_at FROM products ORDER BY created_at DESC`;
    const { rows } = await pool.query(q);
    // write to cache
    await redis.set(CACHE_KEY_PRODUCTS, JSON.stringify(rows), { EX: 60 }); // 60 
    const paged = rows.slice(offset, offset + limit);
    res.json({ page, limit, total: rows.length, items: paged });
  } catch (err) {
    next(err);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { rows } = await pool.query('SELECT id, title, description, price, stock, created_at FROM products WHERE id=$1', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

async function invalidateCache() {
  try {
    await redis.del(CACHE_KEY_PRODUCTS);
  } catch (e) {
    console.error('Redis del error', e);
  }
}

async function insertAudit(userId, action, resource, payload) {
  try {
    await pool.query('INSERT INTO audit_log (user_id, action, resource, payload) VALUES ($1,$2,$3,$4)', [userId, action, resource, payload]);
  } catch (e) {
    console.error('audit insert error', e);
  }
}

export const createProduct = async (req, res, next) => {
  try {
    const { title, description, price, stock } = req.body;
    const q = `INSERT INTO products (title, description, price, stock) VALUES ($1,$2,$3,$4) RETURNING *`;
    const { rows } = await pool.query(q, [title, description, price, stock || 0]);
    await invalidateCache();
    await insertAudit(req.user.id, 'create', 'product', JSON.stringify(rows[0]));
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { title, description, price, stock } = req.body;
    const q = `UPDATE products SET title=$1, description=$2, price=$3, stock=$4 WHERE id=$5 RETURNING *`;
    const { rows } = await pool.query(q, [title, description, price, stock, id]);
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    await invalidateCache();
    await insertAudit(req.user.id, 'update', 'product', JSON.stringify(rows[0]));
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    // check if product is part of any order (SQL constraint or manual check)
    const { rows: orderRows } = await pool.query('SELECT 1 FROM order_items WHERE product_id=$1 LIMIT 1', [id]);
    if (orderRows.length) {
      return res.status(400).json({ message: 'Cannot delete product used in orders' });
    }
    const { rows } = await pool.query('DELETE FROM products WHERE id=$1 RETURNING *', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    await invalidateCache();
    await insertAudit(req.user.id, 'delete', 'product', JSON.stringify(rows[0]));
    res.json({ message: 'deleted' });
  } catch (err) {
    next(err);
  }
};

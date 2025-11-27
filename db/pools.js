import pkg from 'pg';
import config from '../config/index.js';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: config.dbUrl,
  max: 40
});

export default pool;

require('dotenv').config();

const app = require('./app');
const pool = require('./config/db');

const required = ['DATABASE_URL', 'JWT_SECRET', 'DEVICE_KEY'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);

const port = Number(process.env.PORT) || 3000;
pool.query('SELECT NOW()')
  .then(() => app.listen(port, () => console.log(`API listening on port ${port}`)))
  .catch((error) => { console.error('Database connection failed:', error.message); process.exit(1); });

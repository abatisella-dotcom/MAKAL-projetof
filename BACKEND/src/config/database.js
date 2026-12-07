const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { Pool } = require('pg');

const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
const useLocalDb = !isProduction && process.env.USE_LOCAL_DB === 'true';
const connectionString = useLocalDb ? '' : process.env.DATABASE_URL;

// cria o pool de conexoes: usa database_url na nuvem (supabase) ou dados locais do .env
const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false, // necessario para conectar com ssl no supabase
      },
      max: isProduction ? 5 : 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
  : new Pool({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: parseInt(process.env.DB_PORT || '5432', 10),
    });

// avisa no console se der algum erro inesperado no banco
pool.on('error', (err) => {
  console.error('❌ Erro inesperado no pool PostgreSQL:', err.message);
});

module.exports = pool;

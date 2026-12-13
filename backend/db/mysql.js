import mysql from 'mysql2/promise';

// Pool de conexões configurado pelas variáveis do .env
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  // Datas como texto 'AAAA-MM-DD' (evita problema de fuso) e DECIMAL como número
  dateStrings: true,
  decimalNumbers: true
});

export default pool;

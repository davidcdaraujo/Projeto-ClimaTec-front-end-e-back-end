import 'dotenv/config';
import app from './index.js';
import db from './db/mysql.js';

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error('ERRO: defina JWT_SECRET no arquivo .env (veja .env.example).');
  process.exit(1);
}

app.listen(PORT, async () => {
  console.log(`API ClimaTec rodando em http://localhost:${PORT}`);
  try {
    await db.query('SELECT 1');
    console.log('Conectado ao MySQL.');
  } catch (err) {
    console.error('Não foi possível conectar ao MySQL:', err.message);
  }
});

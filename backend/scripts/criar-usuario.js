// Script de carga: cria (ou atualiza a senha de) um usuário no MySQL.
// Uso: npm run seed -- "Nome" email@exemplo.com senha123
// Sem argumentos, cria o usuário de teste teste@climatec.com / 123456
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db from '../db/mysql.js';

const [nome = 'Usuário de Teste', email = 'teste@climatec.com', senha = '123456'] = process.argv.slice(2);

try {
  const hash = await bcrypt.hash(senha, 10);
  await db.query(
    `INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE nome = VALUES(nome), senha_hash = VALUES(senha_hash)`,
    [nome, email.toLowerCase(), hash]
  );
  console.log(`Usuário pronto: ${email} (senha: ${senha})`);
} catch (err) {
  console.error('Erro ao criar usuário:', err.message);
  process.exitCode = 1;
} finally {
  await db.end();
}

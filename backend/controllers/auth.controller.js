import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/mysql.js';
import { textoValido } from '../utils/validacao.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

// POST /login  { email, senha }
export async function login(req, res) {
  try {
    const { email, senha } = req.body || {};
    if (!textoValido(email) || !textoValido(senha)) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const [rows] = await db.query(
      'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?',
      [email.trim().toLowerCase()]
    );
    const usuario = rows[0];

    const senhaConfere = usuario && await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    const token = gerarToken(usuario);
    return res.json({
      token,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao fazer login.' });
  }
}

// POST /usuarios  { nome, email, senha }  (cadastro público)
export async function cadastrarUsuario(req, res) {
  try {
    const { nome, email, senha } = req.body || {};
    const erros = [];
    if (!textoValido(nome, 3, 100)) erros.push('Nome deve ter entre 3 e 100 caracteres.');
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) erros.push('E-mail inválido.');
    if (typeof senha !== 'string' || senha.length < 6) erros.push('Senha deve ter ao menos 6 caracteres.');
    if (erros.length) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });

    const emailNormalizado = email.trim().toLowerCase();
    const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [emailNormalizado]);
    if (existe.length) {
      return res.status(409).json({ erro: 'Já existe um usuário com este e-mail.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const [result] = await db.query(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome.trim(), emailNormalizado, senhaHash]
    );

    return res.status(201).json({ id: result.insertId, nome: nome.trim(), email: emailNormalizado });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao cadastrar usuário.' });
  }
}

// GET /me  (protegida) - devolve o usuário do token
export async function me(req, res) {
  return res.json({ usuario: req.usuario });
}

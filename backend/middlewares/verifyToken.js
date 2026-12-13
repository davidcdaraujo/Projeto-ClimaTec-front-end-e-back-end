import jwt from 'jsonwebtoken';

// Valida o cabeçalho "Authorization: Bearer <token>".
// Ausente, mal formado, inválido ou expirado => 401 (nunca 500).
export default function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ erro: 'Token não informado.' });
  }

  const partes = authHeader.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
    return res.status(401).json({ erro: 'Cabeçalho Authorization mal formado. Use: Bearer <token>.' });
  }

  try {
    const payload = jwt.verify(partes[1], process.env.JWT_SECRET);
    req.usuario = { id: payload.id, nome: payload.nome, email: payload.email };
    return next();
  } catch (err) {
    const mensagem = err.name === 'TokenExpiredError'
      ? 'Token expirado. Faça login novamente.'
      : 'Token inválido.';
    return res.status(401).json({ erro: mensagem });
  }
}

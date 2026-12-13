import { Router } from 'express';
import authRoutes from './auth.routes.js';
import clientesRoutes from './clientes.routes.js';
import servicosRoutes from './servicos.routes.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ api: 'ClimaTec', status: 'ok' });
});

// Rotas públicas: /login e /usuarios (cadastro); /me é protegida
router.use(authRoutes);

// Rotas das entidades (todas protegidas dentro de cada arquivo)
router.use('/clientes', clientesRoutes);
router.use('/servicos', servicosRoutes);

export default router;

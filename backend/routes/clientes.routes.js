import { Router } from 'express';
import verifyToken from '../middlewares/verifyToken.js';
import {
  listar, buscarPorId, cadastrar, atualizar, excluir
} from '../controllers/clientes.controller.js';

const router = Router();

// Todas as rotas de clientes exigem token válido
router.use(verifyToken);

router.get('/', listar);          // filtro: ?nome=
router.get('/:id', buscarPorId);
router.post('/', cadastrar);
router.put('/:id', atualizar);
router.delete('/:id', excluir);

export default router;

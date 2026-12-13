import { Router } from 'express';
import verifyToken from '../middlewares/verifyToken.js';
import {
  listar, buscarPorId, cadastrar, atualizar, excluir
} from '../controllers/servicos.controller.js';

const router = Router();

// Todas as rotas de serviços exigem token válido
router.use(verifyToken);

router.get('/', listar);          // filtros: ?equipamento=&clienteId=&tipo=&concluido=
router.get('/:id', buscarPorId);
router.post('/', cadastrar);
router.put('/:id', atualizar);
router.delete('/:id', excluir);

export default router;

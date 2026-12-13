import { Router } from 'express';
import { login, cadastrarUsuario, me } from '../controllers/auth.controller.js';
import verifyToken from '../middlewares/verifyToken.js';

const router = Router();

router.post('/login', login);            // pública
router.post('/usuarios', cadastrarUsuario); // pública
router.get('/me', verifyToken, me);      // protegida

export default router;

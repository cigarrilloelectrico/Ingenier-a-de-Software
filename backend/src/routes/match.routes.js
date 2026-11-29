import express from 'express';
import { getMatches, getMatchesDesdeAviso } from '../controllers/match.controller.js';
import { authMiddleware, authorizeRoles } from '../middleware/auth.middleware.js';
import { validarIdNumerico } from '../validations/match.validation.js';

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles('Funcionario'));

router.get('/:id', validarIdNumerico, getMatches);
router.get('/aviso/:id', validarIdNumerico, getMatchesDesdeAviso);

export default router;
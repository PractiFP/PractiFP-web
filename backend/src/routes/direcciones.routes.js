import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { limitarIntentos } from '../middlewares/limitarIntentos.js';
import * as direcciones from '../controllers/direcciones.controller.js';

const router = Router();

// Solo las empresas, y con un límite amplio, para que nadie use la API como buscador gratuito
router.use(requireAuth, requireRole('EMPRESA'), limitarIntentos({ nombre: 'direcciones', maximo: 200, ventanaMin: 15, contarTodos: true }));
router.get('/', asyncHandler(direcciones.buscar));
router.get('/calles/:id', asyncHandler(direcciones.situarCalle));

export default router;

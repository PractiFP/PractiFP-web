import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cachePublica } from '../middlewares/cachePublica.js';
import * as ciclos from '../controllers/ciclos.controller.js';

const router = Router();

// Catálogo fijo (no se edita desde la web): 1 hora en la caché de Vercel
router.get('/', cachePublica(3600), asyncHandler(ciclos.listar));

export default router;

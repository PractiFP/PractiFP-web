import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cachePublica } from '../middlewares/cachePublica.js';
import * as tecnologias from '../controllers/tecnologias.controller.js';

const router = Router();

// Catálogo fijo (no se edita desde la web): 1 hora en la caché de Vercel
router.get('/', cachePublica(3600), asyncHandler(tecnologias.listar));

export default router;

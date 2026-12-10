// Fotos de perfil (públicas: se ven en las fichas, el listado de empresas y los candidatos).
import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as cuenta from '../controllers/cuenta.controller.js';

const router = Router();

router.get('/:nombre', asyncHandler(cuenta.foto));

export default router;

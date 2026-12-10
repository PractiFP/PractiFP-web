import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validarId } from '../middlewares/validarId.js';
import * as candidaturas from '../controllers/candidaturas.controller.js';
import * as mensajes from '../controllers/mensajes.controller.js';

const router = Router();

router.patch('/:id/estado', validarId('id'), requireAuth, requireRole('EMPRESA'), asyncHandler(candidaturas.cambiarEstado));
router.patch('/:id/fase', validarId('id'), requireAuth, requireRole('EMPRESA'), asyncHandler(candidaturas.cambiarFase));

// Chat de cada candidatura entre la empresa y el alumno
const participantes = [requireAuth, requireRole('ALUMNO', 'EMPRESA')];
router.get('/mensajes/sin-leer', participantes, asyncHandler(mensajes.sinLeer));
router.get('/:id/mensajes', validarId('id'), participantes, asyncHandler(mensajes.listar));
router.post('/:id/mensajes', validarId('id'), participantes, asyncHandler(mensajes.enviar));

export default router;

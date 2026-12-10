import * as mensajeService from '../services/mensajeService.js';

// GET /api/candidaturas/:id/mensajes?desde=<id>  (alumno de la candidatura o empresa de la oferta)
export async function listar(req, res) {
  res.set('Cache-Control', 'private, no-store');
  res.json({ data: await mensajeService.listar(Number(req.params.id), req.usuario, req.query.desde) });
}

// POST /api/candidaturas/:id/mensajes  { texto }
export async function enviar(req, res) {
  res.status(201).json({ data: await mensajeService.enviar(Number(req.params.id), req.usuario, req.body) });
}

// GET /api/candidaturas/mensajes/sin-leer  →  { sinLeer }
export async function sinLeer(req, res) {
  res.set('Cache-Control', 'private, no-store');
  res.json({ data: { sinLeer: await mensajeService.contarSinLeer(req.usuario) } });
}

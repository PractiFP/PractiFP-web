import * as direccionService from '../services/direccionService.js';

// GET /api/direcciones?q=
export async function buscar(req, res) {
  res.json({ data: await direccionService.buscar(req.query.q) });
}

// GET /api/direcciones/calles/:id
export async function situarCalle(req, res) {
  res.json({ data: await direccionService.situarCalle(req.params.id) });
}

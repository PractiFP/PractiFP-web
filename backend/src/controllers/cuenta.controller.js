import * as cuentaService from '../services/cuentaService.js';

// PUT /api/cuenta/email  { email, password }
export async function cambiarEmail(req, res) {
  const sesion = await cuentaService.cambiarEmail(req.usuario.id, req.body);
  await req.intentoValido?.();
  res.json({ data: sesion });
}

// PUT /api/cuenta/password  { actual, nueva }  →  { token } nuevo (las demás sesiones se cierran)
export async function cambiarPassword(req, res) {
  const { token } = await cuentaService.cambiarPassword(req.usuario.id, req.body);
  await req.intentoValido?.();
  res.json({ data: { actualizada: true, token } });
}

// GET /api/cuenta/datos  →  todos los datos del usuario (JSON descargable)
export async function descargarDatos(req, res) {
  const datos = await cuentaService.exportarDatos(req.usuario);
  res.set('Cache-Control', 'private, no-store');
  res.set('Content-Disposition', 'attachment; filename="practifp-mis-datos.json"');
  res.json({ data: datos });
}

// DELETE /api/cuenta  { password }
export async function eliminar(req, res) {
  await cuentaService.eliminarCuenta(req.usuario, req.body);
  res.json({ data: { eliminada: true } });
}

// PUT /api/cuenta/foto  (multipart: "imagen")  →  sesión con la foto nueva
export async function cambiarFoto(req, res) {
  res.json({ data: await cuentaService.cambiarFoto(req.usuario.id, req.file) });
}

// DELETE /api/cuenta/foto  →  sesión sin foto
export async function quitarFoto(req, res) {
  res.json({ data: await cuentaService.quitarFoto(req.usuario.id) });
}

// GET /api/fotos/:nombre  (pública; el nombre cambia con cada foto, así que se puede guardar en caché)
export async function foto(req, res) {
  const { buffer, tipo } = await cuentaService.leerFoto(req.params.nombre);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.set('X-Content-Type-Options', 'nosniff');
  res.type(tipo).send(buffer);
}

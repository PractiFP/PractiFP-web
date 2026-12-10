import { api, peticion } from './api.js';

export const cambiarEmail = (email, password) => api.put('/cuenta/email', { email, password });
// Devuelve { token } nuevo: las sesiones abiertas en otros dispositivos se cierran
export const cambiarPassword = (actual, nueva) => api.put('/cuenta/password', { actual, nueva });
export const descargarDatos = () => api.get('/cuenta/datos');
export const eliminarCuenta = (password) => peticion('/cuenta', { metodo: 'DELETE', cuerpo: { password } });

/** Sube la foto de perfil (campo "imagen"). Devuelve la sesión actualizada. */
export function subirFoto(archivo) {
  const datos = new FormData();
  datos.append('imagen', archivo);
  return api.put('/cuenta/foto', datos);
}
export const quitarFoto = () => api.delete('/cuenta/foto');

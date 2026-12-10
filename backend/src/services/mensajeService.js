// Chat entre la empresa y cada uno de sus candidatos. Cada candidatura tiene su propia conversación,
// a la que solo acceden el alumno que se inscribió y la empresa que publicó la oferta.
import { HttpError } from '../utils/HttpError.js';
import { validar, reglas, limpiar } from '../utils/validadores.js';
import * as Mensaje from '../models/mensajeModel.js';

export const TEXTO_MAX = 2000;

/** Devuelve la candidatura si el usuario participa en ella; si no, 404 (no se revela que existe). */
async function conAcceso(candidaturaId, usuario) {
  const candidatura = await Mensaje.contexto(candidaturaId);
  const participa = candidatura && (
    (usuario.rol === 'ALUMNO' && candidatura.alumno.id === usuario.alumnoId)
    || (usuario.rol === 'EMPRESA' && candidatura.empresa.id === usuario.empresaId)
  );
  if (!participa) throw new HttpError(404, 'No se ha encontrado la candidatura.');
  return candidatura;
}

const otraParte = (rol) => (rol === 'ALUMNO' ? 'EMPRESA' : 'ALUMNO');

/** Conversación de la candidatura. Al abrirla se marcan como leídos los mensajes recibidos. */
export async function listar(candidaturaId, usuario, desde) {
  const candidatura = await conAcceso(candidaturaId, usuario);
  const despuesDe = Number.isInteger(Number(desde)) && Number(desde) > 0 ? Number(desde) : 0;
  const mensajes = await Mensaje.listar(candidaturaId, despuesDe);
  if (mensajes.some((m) => m.autor !== usuario.rol && !m.leido)) await Mensaje.marcarLeidos(candidaturaId, otraParte(usuario.rol));
  return { candidatura, mensajes };
}

export async function enviar(candidaturaId, usuario, cuerpo = {}) {
  await conAcceso(candidaturaId, usuario);
  const texto = typeof cuerpo.texto === 'string' ? limpiar(cuerpo.texto) : '';
  validar({ texto }, { texto: [reglas.requerido('Escribe un mensaje.'), reglas.longitudMax(TEXTO_MAX)] });
  return Mensaje.crear(candidaturaId, usuario.rol, texto);
}

export const contarSinLeer = (usuario) => Mensaje.contarSinLeer(usuario);

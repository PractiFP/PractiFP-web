// Chat de cada candidatura entre la empresa y el alumno.
import { api } from './api.js';

/** Conversación de una candidatura. Con `desde` (id del último mensaje) solo llegan los nuevos. */
export const obtenerMensajes = (candidaturaId, desde, opciones) =>
  api.get(`/candidaturas/${candidaturaId}/mensajes${desde ? `?desde=${desde}` : ''}`, opciones);
export const enviarMensaje = (candidaturaId, texto) => api.post(`/candidaturas/${candidaturaId}/mensajes`, { texto });
export const mensajesSinLeer = (opciones) => api.get('/candidaturas/mensajes/sin-leer', opciones);

// Aviso para que el menú del panel actualice el número de mensajes sin leer
export const EVENTO_MENSAJES_LEIDOS = 'practifp:mensajes-leidos';
export const avisarMensajesLeidos = () => window.dispatchEvent(new Event(EVENTO_MENSAJES_LEIDOS));

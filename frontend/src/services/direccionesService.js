import { api } from './api.js';

export const buscarDirecciones = (texto, opciones) => api.get(`/direcciones?${new URLSearchParams({ q: texto })}`, opciones);
export const situarCalle = (id) => api.get(`/direcciones/calles/${encodeURIComponent(id)}`);

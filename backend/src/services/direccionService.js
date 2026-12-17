// Búsqueda de direcciones de España con CartoCiudad, el geocodificador público del
// Instituto Geográfico Nacional (gratuito y sin clave; licencia CC BY 4.0).
// Se consulta desde el servidor para que CartoCiudad no reciba la IP de la empresa.
import { HttpError } from '../utils/HttpError.js';
import { limpiar } from '../utils/validadores.js';

const URL_BASE = 'https://www.cartociudad.es/geocoder/api/geocoder';
const MAX_RESULTADOS = 6;
const MIN_CARACTERES = 4;
// Portales, calles y lugares con nombre (p. ej. polígonos industriales)
const TIPOS = ['portal', 'callejero', 'toponimo'];
const EXCLUIDOS = 'municipio,poblacion,provincia,comunidad autonoma,expendeduria,punto_recarga_electrica,ngbe,carretera';

async function consultar(ruta, parametros) {
  try {
    const res = await fetch(`${URL_BASE}/${ruta}?${new URLSearchParams(parametros)}`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`CartoCiudad (${ruta}): ${err.message}`);
    throw new HttpError(502, 'Ahora mismo no se pueden buscar direcciones. Marca la ubicación pulsando en el mapa.');
  }
}

const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'en', 'al']);
const ROMANO = /^(?=.)X{0,3}(IX|IV|V?I{0,3})$/;

/** «AVENIDA CONSTITUCION (DE LA) 20, Sevilla» → «Avenida de la Constitucion 20» */
export function formatearDireccion(direccion, tipoVia) {
  // Lo que va detrás de la última coma es la población, que se devuelve aparte
  const coma = direccion.lastIndexOf(', ');
  let texto = (coma > 0 ? direccion.slice(0, coma) : direccion).trim();
  const via = tipoVia?.trim();
  if (via && texto.startsWith(`${via} `)) {
    let nombre = texto.slice(via.length + 1);
    if (nombre.startsWith(`${via} `)) nombre = nombre.slice(via.length + 1); // «AVENIDA AVENIDA …»
    texto = `${via} ${nombre.replace(/^(.+?) \(((?:DE )?(?:LA|LAS|EL|LOS)|DEL|DE)\)/, '$2 $1')}`;
  }
  return texto.split(/\s+/).map((palabra, i) => {
    if (palabra !== palabra.toUpperCase() || ROMANO.test(palabra)) return palabra;
    const minuscula = palabra.toLowerCase();
    if (i > 0 && MINUSCULAS.has(minuscula)) return minuscula;
    return minuscula.replace(/(^|[-/(.'’])(\p{L})/gu, (_, antes, letra) => antes + letra.toUpperCase());
  }).join(' ');
}

// CartoCiudad devuelve 0,0 cuando el resultado es una calle entera (sin número)
const tieneCoordenadas = (c) => Number.isFinite(c?.lat) && Number.isFinite(c?.lng) && (c.lat !== 0 || c.lng !== 0);
const redondear = (n) => Number(n.toFixed(6));

function aSugerencia(c) {
  const situada = tieneCoordenadas(c);
  const cp = /^\d{5}$/.test(c.postalCode ?? '') ? c.postalCode : null;
  const zona = [...new Set([c.poblacion, c.muni, c.province].filter(Boolean))].join(', ');
  return {
    id: String(c.id),
    tipo: c.type,
    direccion: formatearDireccion(c.address, c.tip_via),
    localidad: c.muni,
    detalle: [cp, zona].filter(Boolean).join(' '),
    latitud: situada ? redondear(c.lat) : null,
    longitud: situada ? redondear(c.lng) : null,
  };
}

/** Sugerencias para el texto que se está escribiendo. */
export async function buscar(texto) {
  const q = typeof texto === 'string' ? limpiar(texto).slice(0, 200) : '';
  if (q.length < MIN_CARACTERES) return [];
  const candidatos = await consultar('candidates', { q, limit: 12, no_process: EXCLUIDOS });
  const vistas = new Set();
  return (Array.isArray(candidatos) ? candidatos : [])
    .filter((c) => TIPOS.includes(c.type) && c.address && c.muni && (tieneCoordenadas(c) || c.type === 'callejero'))
    .map(aSugerencia)
    .filter((s) => {
      const clave = `${s.direccion}|${s.detalle}`;
      return vistas.has(clave) ? false : vistas.add(clave);
    })
    .slice(0, MAX_RESULTADOS);
}

/** Coordenadas de una calle elegida sin número. */
export async function situarCalle(id) {
  if (!/^\d{1,20}$/.test(id)) throw new HttpError(400, 'La calle indicada no es válida.');
  const calle = await consultar('find', { id, type: 'callejero' });
  if (!tieneCoordenadas(calle)) throw new HttpError(404, 'No se ha podido situar esa calle. Márcala pulsando en el mapa.');
  return { latitud: redondear(calle.lat), longitud: redondear(calle.lng) };
}

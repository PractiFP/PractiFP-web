// Campo de dirección con sugerencias mientras se escribe (patrón «combobox» accesible):
// flechas para moverse, Intro para elegir y Escape para cerrar.
import { useEffect, useId, useState } from 'react';
import { useDiferido } from '../hooks/useDiferido.js';
import { buscarDirecciones } from '../services/direccionesService.js';
import Campo from './Campo.jsx';
import Icono from './Icono.jsx';

const MIN_CARACTERES = 4;
const INICIAL = { texto: '', lista: [], error: null };

/**
 * `buscar`: false cuando el texto ya corresponde a la ubicación elegida (no hace falta sugerir nada).
 * `onElegir` recibe la sugerencia completa.
 */
export default function BuscadorDireccion({ valor, onCambiar, onElegir, buscar, error }) {
  const id = useId();
  const [resultado, setResultado] = useState(INICIAL);
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(-1);
  const texto = valor.trim();
  const diferido = useDiferido(texto, 300);
  const activo = buscar && abierto && texto.length >= MIN_CARACTERES;

  useEffect(() => {
    if (!activo || diferido !== texto) return undefined;
    const control = new AbortController();
    buscarDirecciones(diferido, { signal: control.signal })
      .then((lista) => { setResultado({ texto: diferido, lista, error: null }); setActiva(-1); })
      .catch((err) => { if (err.name !== 'AbortError') setResultado({ texto: diferido, lista: [], error: err.message }); });
    return () => control.abort();
  }, [activo, diferido, texto]);

  const buscando = activo && resultado.texto !== texto;
  // Mientras llega la búsqueda nueva se siguen viendo las sugerencias anteriores, para que no parpadee
  const lista = activo ? resultado.lista : [];

  function elegir(sugerencia) {
    setAbierto(false);
    setResultado(INICIAL);
    setActiva(-1);
    onElegir(sugerencia);
  }

  function alPulsarTecla(e) {
    if (e.key === 'Escape') { setAbierto(false); return; }
    if (e.key === 'Enter' && activo) {
      e.preventDefault(); // con las sugerencias abiertas, Intro elige; no envía el formulario
      const elegida = lista[activa] ?? (buscando ? null : lista[0]);
      if (elegida) elegir(elegida);
      else if (!buscando) setAbierto(false);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setAbierto(true);
      if (lista.length) setActiva((a) => (e.key === 'ArrowDown' ? (a + 1) % lista.length : (a <= 0 ? lista.length : a) - 1));
    }
  }

  let aviso = null;
  if (activo && !lista.length) {
    if (buscando) aviso = 'Buscando…';
    else aviso = resultado.error || 'No encontramos esa dirección. Prueba a añadir la localidad o márcala en el mapa.';
  }

  return (
    <div className="buscador-direccion">
      <Campo etiqueta="Dirección" name="direccion" value={valor} error={error} placeholder="Calle, número y localidad"
        onChange={(e) => { setAbierto(true); onCambiar(e.target.value); }} onKeyDown={alPulsarTecla} onBlur={() => setAbierto(false)}
        autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={lista.length > 0} aria-controls={`${id}-lista`}
        aria-activedescendant={lista[activa] ? `${id}-${activa}` : undefined} />
      {activo && (
        // Sin perder el foco del campo al pulsar una sugerencia
        <div className="buscador-direccion__panel" onMouseDown={(e) => e.preventDefault()}>
          <ul id={`${id}-lista`} role="listbox" aria-label="Direcciones sugeridas" hidden={!lista.length}>
            {lista.map((s, i) => (
              <li key={s.id} id={`${id}-${i}`} role="option" aria-selected={i === activa} onMouseEnter={() => setActiva(i)} onClick={() => elegir(s)}>
                <Icono nombre="ubicacion" tamano={18} />
                <span><strong>{s.direccion}</strong><small>{s.detalle}</small></span>
              </li>
            ))}
          </ul>
          {aviso && <p>{aviso}</p>}
          {lista.length > 0 && <small className="buscador-direccion__fuente">CartoCiudad, CC BY 4.0 ign.es</small>}
        </div>
      )}
      <span className="visualmente-oculto" role="status">{lista.length > 0 && !buscando ? `${lista.length} sugerencias` : aviso}</span>
    </div>
  );
}

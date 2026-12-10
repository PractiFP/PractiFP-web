// Empresas: listado filtrable y mapa interactivo (Leaflet + OpenStreetMap).
// Pulsar una tarjeta la muestra en el mapa. Con ?empresa=<id> (desde la ficha de una empresa)
// el mapa se abre centrado en esa empresa.
import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePeticion } from '../hooks/usePeticion.js';
import { listarEmpresas } from '../services/empresasService.js';
import { MapaEmpresas } from '../components/mapa/index.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import Icono from '../components/Icono.jsx';
import LogoEmpresa from '../components/LogoEmpresa.jsx';
import InsigniaVerificada from '../components/InsigniaVerificada.jsx';

export default function Empresas() {
  const [params, setParams] = useSearchParams();
  const [texto, setTexto] = useState(params.get('q') || '');
  const [seleccionada, setSeleccionada] = useState(() => Number(params.get('empresa')) || null);
  const mapa = useRef(null);
  const listaRef = useRef(null);
  // "empresa" solo indica qué empresa mostrar en el mapa: no se envía como filtro a la API
  const filtros = new URLSearchParams(params);
  filtros.delete('empresa');
  const consulta = filtros.toString();
  const { datos, cargando, error, recargar } = usePeticion((o) => listarEmpresas(consulta, o), [consulta]);

  const cambiar = (clave, valor) => {
    const n = new URLSearchParams(params);
    if (valor) n.set(clave, valor); else n.delete(clave);
    n.delete('empresa');
    setParams(n, { replace: true });
    setSeleccionada(null);
  };

  /** Muestra la empresa en el mapa. En el móvil el mapa está encima de la lista: se sube hasta él. */
  const mostrarEnMapa = (empresa) => {
    if (empresa.latitud === null) return;
    setSeleccionada(empresa.id);
    const caja = mapa.current?.getBoundingClientRect();
    if (caja && (caja.top < 0 || caja.bottom > window.innerHeight)) mapa.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  useEffect(() => {
    if (texto === (params.get('q') || '')) return undefined;
    const t = setTimeout(() => cambiar('q', texto.trim()), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto]);

  const empresas = datos?.empresas ?? [];
  const sinUbicacion = empresas.filter((e) => e.latitud === null).length;

  // Al llegar con una empresa elegida (o al elegirla en el mapa), su tarjeta se ve en la lista
  useEffect(() => {
    const tarjeta = seleccionada && listaRef.current?.querySelector(`[data-empresa="${seleccionada}"]`);
    const contenedor = listaRef.current;
    if (!tarjeta || contenedor.scrollHeight <= contenedor.clientHeight) return;
    const arriba = tarjeta.getBoundingClientRect().top - contenedor.getBoundingClientRect().top + contenedor.scrollTop;
    if (arriba < contenedor.scrollTop || arriba + tarjeta.offsetHeight > contenedor.scrollTop + contenedor.clientHeight) {
      contenedor.scrollTo({ top: arriba - 8, behavior: 'smooth' });
    }
  }, [seleccionada, datos]);

  return (
    <div className="contenedor seccion pila">
      <div>
        <h1>Empresas</h1>
        <p className="texto-suave">Encuentra empresas cerca de ti y consulta sus ofertas de prácticas.</p>
      </div>
      <div className="fila-formulario">
        <div className="campo">
          <label htmlFor="e-q">Nombre</label>
          <input id="e-q" type="search" className="entrada" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar empresa" />
        </div>
        <div className="campo">
          <label htmlFor="e-loc">Localidad</label>
          <select id="e-loc" className="entrada" value={params.get('localidad') || ''} onChange={(e) => cambiar('localidad', e.target.value)}>
            <option value="">Todas</option>
            {(datos?.localidades ?? []).map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>

      {error && <MensajeError mensaje={error.message} onReintentar={recargar} />}
      <div className="empresas-mapa">
        <div className="empresas-mapa__lista" ref={listaRef}>
          {cargando && !datos && <Cargando />}
          {datos && (empresas.length ? (
            <ul className="lista-empresas" aria-label="Empresas">
              {empresas.map((e) => (
                <li key={e.id} data-empresa={e.id}
                  className={`tarjeta-empresa ${e.latitud !== null ? 'tarjeta-empresa--pulsable' : ''} ${seleccionada === e.id ? 'tarjeta-empresa--activa' : ''}`}
                  onClick={(ev) => { if (!ev.target.closest('a, button')) mostrarEnMapa(e); }}>
                  <div className="fila-centrada">
                    <LogoEmpresa empresa={e} />
                    <div className="tarjeta-empresa__titulo">
                      <h2><Link to={`/empresas/${e.id}`} className="enlace-fuerte">{e.nombre}</Link></h2>
                      <InsigniaVerificada verificada={e.verificada} />
                    </div>
                  </div>
                  <ul className="metadatos">
                    {e.localidad && <li><Icono nombre="ubicacion" tamano={15} /> {e.localidad}</li>}
                    <li><Icono nombre="maletin" tamano={15} /> {e.ofertasAbiertas} {e.ofertasAbiertas === 1 ? 'oferta abierta' : 'ofertas abiertas'}</li>
                    {e.valoracionMedia !== null && <li><Icono nombre="estrella" tamano={15} /> {e.valoracionMedia.toLocaleString('es-ES')}</li>}
                  </ul>
                  {e.latitud !== null && (
                    // Para teclado y lectores de pantalla (con el ratón o el dedo basta con pulsar la tarjeta)
                    <button type="button" className="tarjeta-empresa__pulsar visualmente-oculto" onClick={() => mostrarEnMapa(e)} aria-pressed={seleccionada === e.id}>
                      Mostrar {e.nombre} en el mapa
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : <div className="vacio"><p>No hay empresas que coincidan con la búsqueda.</p></div>)}
        </div>
        <div className="empresas-mapa__mapa" ref={mapa}>
          <Suspense fallback={<Cargando texto="Cargando el mapa…" />}>
            <MapaEmpresas empresas={empresas} seleccionada={seleccionada} onSeleccionar={setSeleccionada} />
          </Suspense>
          {sinUbicacion > 0 && <p className="nota">{sinUbicacion === 1 ? 'Una empresa no tiene' : `${sinUbicacion} empresas no tienen`} ubicación y no aparece en el mapa.</p>}
        </div>
      </div>
    </div>
  );
}

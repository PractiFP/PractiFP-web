// Edición del perfil público de la empresa.
import { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { usePeticion } from '../../../hooks/usePeticion.js';
import { miPerfil, actualizarMiPerfil } from '../../../services/empresasService.js';
import { situarCalle } from '../../../services/direccionesService.js';
import { validar, reglas } from '../../../utils/validadores.js';
import Campo from '../../../components/Campo.jsx';
import Boton from '../../../components/Boton.jsx';
import Icono from '../../../components/Icono.jsx';
import Cargando from '../../../components/Cargando.jsx';
import MensajeError from '../../../components/MensajeError.jsx';
import InsigniaVerificada from '../../../components/InsigniaVerificada.jsx';
import { MapaUbicacion } from '../../../components/mapa/index.js';
import FotoPerfil from '../../../components/FotoPerfil.jsx';
import BuscadorDireccion from '../../../components/BuscadorDireccion.jsx';

const ESQUEMA = {
  nombre: [reglas.requerido(), reglas.longitudMax(150)],
  web: [reglas.longitudMax(255), reglas.url()],
  telefono: [reglas.telefono()],
  localidad: [reglas.requerido(), reglas.longitudMax(100)],
  direccion: [reglas.longitudMax(200)],
  descripcion: [reglas.longitudMax(2000)],
  latitud: [reglas.numeroEntre(-90, 90, 'La latitud debe estar entre -90 y 90.')],
  longitud: [reglas.numeroEntre(-180, 180, 'La longitud debe estar entre -180 y 180.')],
};
const texto = (v) => (v === null || v === undefined ? '' : String(v));
const aFormulario = (p) => Object.fromEntries(['nombre', 'web', 'telefono', 'localidad', 'direccion', 'descripcion', 'latitud', 'longitud'].map((k) => [k, texto(p[k])]));

const normalizar = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
/**
 * ¿La dirección escrita es la que señala el marcador? Se admiten cambios de tildes o mayúsculas y añadidos
 * como «, planta 2». Si solo se eligió la calle (exacta: false), añadir el número sí cambia la ubicación.
 */
function correspondeA(direccion, { texto: base, exacta }) {
  const [escrita, elegida] = [normalizar(direccion), normalizar(base)];
  if (escrita === elegida) return true;
  return exacta && elegida !== '' && escrita.startsWith(elegida) && !/^[\p{L}\d]/u.test(escrita.slice(elegida.length));
}

export default function PerfilEmpresa() {
  const perfil = usePeticion(miPerfil);
  if (perfil.cargando) return <Cargando />;
  if (perfil.error) return <MensajeError mensaje={perfil.error.message} onReintentar={perfil.recargar} />;
  return <Formulario perfil={perfil.datos} />;
}

function Formulario({ perfil }) {
  const { refrescarUsuario } = useAuth();
  const toast = useToast();
  const [datos, setDatos] = useState(() => aFormulario(perfil));
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  // Dirección a la que corresponde el marcador del mapa (null si la empresa no está en el mapa)
  const [marcada, setMarcada] = useState(() => (perfil.latitud === null ? null : { texto: texto(perfil.direccion), exacta: true }));
  const [zoom, setZoom] = useState(15);

  const situada = datos.latitud !== '' && datos.longitud !== '';
  const coincide = situada && marcada !== null && correspondeA(datos.direccion, marcada);
  const errorMapa = errores.latitud || errores.longitud;
  let estadoUbicacion = 'Todavía no apareces en el mapa de empresas. Elige tu dirección o pulsa en el mapa.';
  if (situada && !coincide) estadoUbicacion = 'Has cambiado la dirección, pero el marcador sigue en el sitio anterior. Elige una sugerencia o muévelo.';
  else if (situada && !marcada.exacta) estadoUbicacion = 'Hemos marcado la calle. Añade el número o arrastra el marcador hasta tu puerta.';
  else if (situada) estadoUbicacion = '¿No es el punto exacto? Arrastra el marcador o pulsa en el mapa.';

  function situar(lat, lng, origen) {
    setDatos((d) => ({ ...d, latitud: String(lat), longitud: String(lng) }));
    setMarcada(origen);
    setErrores((e) => ({ ...e, latitud: undefined, longitud: undefined }));
  }

  function quitarDelMapa() {
    setDatos((d) => ({ ...d, latitud: '', longitud: '' }));
    setMarcada(null);
    setErrores((e) => ({ ...e, latitud: undefined, longitud: undefined }));
  }

  async function elegirDireccion(s) {
    setDatos((d) => ({ ...d, direccion: s.direccion, localidad: s.localidad }));
    setErrores((e) => ({ ...e, direccion: undefined, localidad: undefined }));
    try {
      const punto = s.latitud === null ? await situarCalle(s.id) : s;
      const exacta = s.tipo !== 'callejero';
      setZoom(exacta ? 17 : 16);
      situar(punto.latitud, punto.longitud, { texto: s.direccion, exacta });
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));

  async function guardar(e) {
    e.preventDefault();
    const errs = validar(datos, ESQUEMA);
    setErrores(errs);
    if (Object.keys(errs).length) return toast('Revisa los campos marcados.', 'error');
    setGuardando(true);
    try {
      const actualizado = await actualizarMiPerfil(datos);
      setDatos(aFormulario(actualizado));
      await refrescarUsuario();
      toast('Perfil de empresa actualizado.');
    } catch (err) {
      if (err.detalles) setErrores(err.detalles);
      toast(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <div className="panel__cabecera panel__cabecera--acciones">
        <div>
          <h1>Perfil de empresa</h1>
          <p className="texto-suave">Información pública que verán los alumnos. <InsigniaVerificada verificada={perfil.verificada} /></p>
        </div>
        <Link to={`/empresas/${perfil.id}`} className="boton boton--secundario"><Icono nombre="ojo" tamano={16} /> Ver ficha pública</Link>
      </div>

      <FotoPerfil />

      <form className="tarjeta formulario" onSubmit={guardar} noValidate>
        <div className="rejilla-2">
          <Campo etiqueta="Nombre" name="nombre" value={datos.nombre} onChange={cambiar} error={errores.nombre} autoComplete="organization" />
          <Campo etiqueta="Página web" name="web" tipo="url" value={datos.web} onChange={cambiar} error={errores.web} placeholder="https://" />
          <Campo etiqueta="Teléfono" name="telefono" tipo="tel" value={datos.telefono} onChange={cambiar} error={errores.telefono} autoComplete="tel" />
        </div>
        <Campo como="textarea" etiqueta="Descripción" name="descripcion" value={datos.descripcion} onChange={cambiar} error={errores.descripcion}
          maxLength={2000} rows={5} placeholder="A qué se dedica la empresa y qué aprenderán los alumnos en prácticas." />

        <fieldset className="grupo">
          <legend>Dónde está la empresa</legend>
          <p className="campo__ayuda">Escribe la dirección y elige una de las sugerencias: la localidad y el mapa se rellenan solos.</p>
          <div className="rejilla-direccion">
            <BuscadorDireccion valor={datos.direccion} onCambiar={(direccion) => setDatos((d) => ({ ...d, direccion }))}
              onElegir={elegirDireccion} buscar={!coincide} error={errores.direccion} />
            <Campo etiqueta="Localidad" name="localidad" value={datos.localidad} onChange={cambiar} error={errores.localidad} autoComplete="address-level2" />
          </div>
          <Suspense fallback={<Cargando texto="Cargando el mapa…" />}>
            <MapaUbicacion latitud={parseFloat(datos.latitud)} longitud={parseFloat(datos.longitud)} zoom={zoom} alto={300}
              onElegir={(lat, lng) => situar(lat, lng, { texto: datos.direccion, exacta: true })} />
          </Suspense>
          {errorMapa && <span className="campo__error" role="alert">{errorMapa}</span>}
          <div className="ubicacion-estado">
            <span role="status" className={situada && !coincide ? 'ubicacion-estado--aviso' : ''}>{estadoUbicacion}</span>
            {situada && <Boton type="button" variante="fantasma" tamano="pequeno" onClick={quitarDelMapa}>Quitar del mapa</Boton>}
          </div>
        </fieldset>
        <div><Boton type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar cambios'}</Boton></div>
      </form>
    </>
  );
}

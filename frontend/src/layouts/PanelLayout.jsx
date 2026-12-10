// Estructura de los paneles privados: menú lateral según el rol + contenido.
import { Suspense, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Cargando from '../components/Cargando.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from '../components/Avatar.jsx';
import Icono from '../components/Icono.jsx';
import { RUTA_PERFIL } from '../utils/rutas.js';
import { usePeticion } from '../hooks/usePeticion.js';
import { mensajesSinLeer, EVENTO_MENSAJES_LEIDOS } from '../services/mensajesService.js';

// Las secciones se irán añadiendo en cada fase (perfil, ofertas, candidaturas...)
const MENU = {
  ALUMNO: [
    { to: '/panel/alumno', texto: 'Dashboard', icono: 'panel' },
    { to: '/panel/alumno/perfil', texto: 'Mi perfil', icono: 'usuario' },
    { to: '/panel/alumno/portfolio', texto: 'Mi portfolio', icono: 'codigo' },
    { to: '/panel/alumno/tecnologias', texto: 'Mis tecnologías', icono: 'capas' },
    { to: '/panel/alumno/candidaturas', texto: 'Mis candidaturas', icono: 'maletin', avisos: true },
    { to: '/panel/alumno/favoritos', texto: 'Mis favoritos', icono: 'corazon' },
    { to: '/panel/alumno/configuracion', texto: 'Configuración', icono: 'ajustes' },
  ],
  EMPRESA: [
    { to: '/panel/empresa', texto: 'Dashboard', icono: 'panel' },
    { to: '/panel/empresa/perfil', texto: 'Perfil de empresa', icono: 'empresa' },
    { to: '/panel/empresa/ofertas', texto: 'Mis ofertas', icono: 'maletin' },
    { to: '/panel/empresa/ofertas/nueva', texto: 'Crear oferta', icono: 'mas' },
    { to: '/panel/empresa/candidatos', texto: 'Candidatos', icono: 'usuarios', avisos: true },
    { to: '/panel/empresa/procesos', texto: 'Procesos de selección', icono: 'capas' },
    { to: '/panel/empresa/valoraciones', texto: 'Valoraciones', icono: 'estrella' },
    { to: '/panel/empresa/configuracion', texto: 'Configuración', icono: 'ajustes' },
  ],
  ADMIN: [
    { to: '/panel/admin', texto: 'Dashboard', icono: 'panel' },
    { to: '/panel/admin/usuarios', texto: 'Usuarios', icono: 'usuarios' },
    { to: '/panel/admin/empresas', texto: 'Empresas', icono: 'empresa' },
    { to: '/panel/admin/verificacion', texto: 'Verificación', icono: 'escudo' },
    { to: '/panel/admin/ofertas', texto: 'Ofertas', icono: 'maletin' },
    { to: '/panel/admin/valoraciones', texto: 'Valoraciones', icono: 'estrella' },
    { to: '/panel/admin/configuracion', texto: 'Configuración', icono: 'ajustes' },
  ],
};
const ROL = { ALUMNO: 'Alumno', EMPRESA: 'Empresa', ADMIN: 'Administrador' };

export default function PanelLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const { pathname } = useLocation();
  // Mensajes de chat sin leer: se vuelven a consultar al cambiar de sección
  const conChat = usuario.rol !== 'ADMIN';
  const avisos = usePeticion((o) => (conChat ? mensajesSinLeer(o) : Promise.resolve(null)), [pathname, conChat]);
  const sinLeer = avisos.datos?.sinLeer ?? 0;
  const { recargar } = avisos;
  useEffect(() => {
    window.addEventListener(EVENTO_MENSAJES_LEIDOS, recargar);
    return () => window.removeEventListener(EVENTO_MENSAJES_LEIDOS, recargar);
  }, [recargar]);
  return (
    <div className="contenedor panel">
      <aside className="panel__lateral">
        <Link to={RUTA_PERFIL[usuario.rol]} className="panel__quien" title="Ir a mi perfil">
          <Avatar usuario={usuario} tamano={36} />
          <div>
            <strong>{usuario.nombre}</strong>
            <span>{ROL[usuario.rol]}{usuario.ciclo ? ` · ${usuario.ciclo}` : ''}</span>
          </div>
        </Link>
        <nav aria-label="Secciones del panel" className="panel__menu">
          {MENU[usuario.rol].map((item) => (
            <NavLink key={item.to} to={item.to} end>
              <Icono nombre={item.icono} /> {item.texto}
              {item.avisos && sinLeer > 0 && <span className="insignia-avisos" title={`${sinLeer} ${sinLeer === 1 ? 'mensaje sin leer' : 'mensajes sin leer'}`}>{sinLeer}<span className="visualmente-oculto"> {sinLeer === 1 ? 'mensaje sin leer' : 'mensajes sin leer'}</span></span>}
            </NavLink>
          ))}
          <button type="button" onClick={cerrarSesion}><Icono nombre="salir" /> Cerrar sesión</button>
        </nav>
      </aside>
      <section className="panel__contenido">
        <Suspense fallback={<Cargando />}><Outlet /></Suspense>
      </section>
    </div>
  );
}

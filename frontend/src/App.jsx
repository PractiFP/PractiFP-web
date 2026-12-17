// Definición de rutas de la aplicación.
// Las páginas de los paneles y las menos visitadas se descargan solo cuando se abren (lazy),
// para que la portada y el buscador de ofertas carguen menos código.
import { lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import PanelLayout from './layouts/PanelLayout.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import SoloInvitados from './components/SoloInvitados.jsx';
import Inicio from './pages/Inicio.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import IrAlPanel from './pages/panel/IrAlPanel.jsx';
import BuscarOfertas from './pages/BuscarOfertas.jsx';
import DetalleOferta from './pages/DetalleOferta.jsx';
import Empresas from './pages/Empresas.jsx';

const RecuperarPassword = lazy(() => import('./pages/RecuperarPassword.jsx'));
const RestablecerPassword = lazy(() => import('./pages/RestablecerPassword.jsx'));
const Privacidad = lazy(() => import('./pages/Privacidad.jsx'));
const Ayuda = lazy(() => import('./pages/Ayuda.jsx'));
const PerfilAlumno = lazy(() => import('./pages/PerfilAlumno.jsx'));
const DetalleEmpresa = lazy(() => import('./pages/DetalleEmpresa.jsx'));
const DashboardAlumno = lazy(() => import('./pages/panel/DashboardAlumno.jsx'));
const DashboardEmpresa = lazy(() => import('./pages/panel/DashboardEmpresa.jsx'));
const DashboardAdmin = lazy(() => import('./pages/panel/DashboardAdmin.jsx'));
const Configuracion = lazy(() => import('./pages/panel/Configuracion.jsx'));
const MiPerfil = lazy(() => import('./pages/panel/alumno/MiPerfil.jsx'));
const MisTecnologias = lazy(() => import('./pages/panel/alumno/MisTecnologias.jsx'));
const PerfilEmpresa = lazy(() => import('./pages/panel/empresa/PerfilEmpresa.jsx'));
const MisOfertas = lazy(() => import('./pages/panel/empresa/MisOfertas.jsx'));
const FormularioOferta = lazy(() => import('./pages/panel/empresa/FormularioOferta.jsx'));
const Candidatos = lazy(() => import('./pages/panel/empresa/Candidatos.jsx'));
const ProcesosSeleccion = lazy(() => import('./pages/panel/empresa/ProcesosSeleccion.jsx'));
const MisCandidaturas = lazy(() => import('./pages/panel/alumno/MisCandidaturas.jsx'));
const MisFavoritos = lazy(() => import('./pages/panel/alumno/MisFavoritos.jsx'));
const MiPortfolio = lazy(() => import('./pages/panel/alumno/MiPortfolio.jsx'));
const ValoracionesRecibidas = lazy(() => import('./pages/panel/empresa/ValoracionesRecibidas.jsx'));
const GestionUsuarios = lazy(() => import('./pages/panel/admin/GestionUsuarios.jsx'));
const GestionEmpresas = lazy(() => import('./pages/panel/admin/GestionEmpresas.jsx'));
const VerificacionEmpresas = lazy(() => import('./pages/panel/admin/VerificacionEmpresas.jsx'));
const GestionOfertas = lazy(() => import('./pages/panel/admin/GestionOfertas.jsx'));
const ModeracionValoraciones = lazy(() => import('./pages/panel/admin/ModeracionValoraciones.jsx'));

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/ofertas" element={<BuscarOfertas />} />
        <Route path="/ofertas/:id" element={<DetalleOferta />} />
        <Route path="/empresas" element={<Empresas />} />
        <Route path="/empresas/:id" element={<DetalleEmpresa />} />
        <Route path="/alumnos/:id" element={<PerfilAlumno />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/ayuda" element={<Ayuda />} />
        <Route path="/restablecer-contrasena" element={<RestablecerPassword />} />
        <Route element={<SoloInvitados />}>
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/recuperar-contrasena" element={<RecuperarPassword />} />
        </Route>

        {/* /panel lleva al panel del rol del usuario */}
        <Route path="/panel" element={<RutaProtegida><IrAlPanel /></RutaProtegida>} />

        <Route path="/panel/alumno" element={<RutaProtegida roles={['ALUMNO']}><PanelLayout /></RutaProtegida>}>
          <Route index element={<DashboardAlumno />} />
          <Route path="perfil" element={<MiPerfil />} />
          <Route path="portfolio" element={<MiPortfolio />} />
          <Route path="tecnologias" element={<MisTecnologias />} />
          <Route path="candidaturas" element={<MisCandidaturas />} />
          <Route path="favoritos" element={<MisFavoritos />} />
          <Route path="configuracion" element={<Configuracion />} />
        </Route>
        <Route path="/panel/empresa" element={<RutaProtegida roles={['EMPRESA']}><PanelLayout /></RutaProtegida>}>
          <Route index element={<DashboardEmpresa />} />
          <Route path="perfil" element={<PerfilEmpresa />} />
          <Route path="ofertas" element={<MisOfertas />} />
          <Route path="ofertas/nueva" element={<FormularioOferta />} />
          <Route path="ofertas/:id/editar" element={<FormularioOferta />} />
          <Route path="candidatos" element={<Candidatos />} />
          <Route path="procesos" element={<ProcesosSeleccion />} />
          <Route path="valoraciones" element={<ValoracionesRecibidas />} />
          <Route path="configuracion" element={<Configuracion />} />
        </Route>
        <Route path="/panel/admin" element={<RutaProtegida roles={['ADMIN']}><PanelLayout /></RutaProtegida>}>
          <Route index element={<DashboardAdmin />} />
          <Route path="usuarios" element={<GestionUsuarios />} />
          <Route path="empresas" element={<GestionEmpresas />} />
          <Route path="verificacion" element={<VerificacionEmpresas />} />
          <Route path="ofertas" element={<GestionOfertas />} />
          <Route path="valoraciones" element={<ModeracionValoraciones />} />
          <Route path="configuracion" element={<Configuracion />} />
        </Route>

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

// Logo de la empresa (su foto de perfil) o, si no tiene, un cuadro con sus iniciales.
import { colorEmpresa, iniciales } from '../utils/formato.js';
import { urlFoto } from '../services/api.js';

export default function LogoEmpresa({ empresa, tamano = 46 }) {
  const estilo = { width: tamano, height: tamano, borderRadius: tamano * 0.22 };
  if (empresa.foto) {
    return <img className="logo-empresa logo-empresa--foto" src={urlFoto(empresa.foto)} alt="" width={tamano} height={tamano} style={estilo} loading="lazy" decoding="async" />;
  }
  return (
    <span className="logo-empresa" aria-hidden="true" style={{ ...estilo, background: colorEmpresa(empresa.id), fontSize: tamano * 0.34 }}>
      {iniciales(empresa.nombre)}
    </span>
  );
}

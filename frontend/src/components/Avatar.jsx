// Foto de perfil del usuario o, si no tiene, un círculo con sus iniciales. El color depende del rol.
import { urlFoto } from '../services/api.js';

const iniciales = (texto = '') => texto.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

export default function Avatar({ usuario, tamano = 32, className = '' }) {
  const estilo = { width: tamano, height: tamano, fontSize: tamano * 0.38 };
  if (usuario.foto) {
    return <img className={`avatar avatar--foto ${className}`} src={urlFoto(usuario.foto)} alt="" width={tamano} height={tamano} style={estilo} loading="lazy" decoding="async" />;
  }
  return (
    <span className={`avatar avatar--${usuario.rol.toLowerCase()} ${className}`} style={estilo} aria-hidden="true">
      {usuario.rol === 'ADMIN' ? 'A' : iniciales(usuario.nombre)}
    </span>
  );
}

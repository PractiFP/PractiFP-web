// Foto de perfil del alumno o logo de la empresa: subir, cambiar o quitar.
// Antes de subirla, la imagen se recorta (o encaja) en un cuadrado de 512 px en el navegador,
// así una foto del móvil de varios MB se queda en unos pocos KB.
import { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { subirFoto, quitarFoto } from '../services/cuentaService.js';
import { MB } from '../utils/formato.js';
import Avatar from './Avatar.jsx';
import LogoEmpresa from './LogoEmpresa.jsx';
import Boton from './Boton.jsx';
import Icono from './Icono.jsx';
import ModalConfirmar from './ModalConfirmar.jsx';

const TIPOS = ['image/jpeg', 'image/png', 'image/webp'];
const LADO = 512;

/**
 * Devuelve la imagen como un cuadrado de LADO px como máximo.
 * - "recortar" (fotos de alumnos): se queda con el centro de la imagen.
 * - "encajar" (logos): la imagen entera sobre fondo blanco, sin cortar nada.
 */
async function prepararImagen(archivo, modo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise((ok, mal) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => mal(new Error('No se ha podido leer la imagen.'));
      i.src = url;
    });
    const { naturalWidth: an, naturalHeight: al } = img;
    const lado = Math.min(LADO, modo === 'recortar' ? Math.min(an, al) : Math.max(an, al));
    const lienzo = document.createElement('canvas');
    lienzo.width = lado;
    lienzo.height = lado;
    const ctx = lienzo.getContext('2d');
    const png = archivo.type === 'image/png';
    if (!png) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, lado, lado); }
    if (modo === 'recortar') {
      const corte = Math.min(an, al);
      ctx.drawImage(img, (an - corte) / 2, (al - corte) / 2, corte, corte, 0, 0, lado, lado);
    } else {
      const escala = lado / Math.max(an, al);
      const [w, h] = [an * escala, al * escala];
      ctx.drawImage(img, (lado - w) / 2, (lado - h) / 2, w, h);
    }
    const tipo = png ? 'image/png' : 'image/jpeg';
    const blob = await new Promise((ok) => lienzo.toBlob(ok, tipo, 0.88));
    return blob ? new File([blob], png ? 'foto.png' : 'foto.jpg', { type: tipo }) : archivo;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function FotoPerfil() {
  const { usuario, setUsuario } = useAuth();
  const toast = useToast();
  const entrada = useRef(null);
  const [error, setError] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [quitando, setQuitando] = useState(false);
  const esEmpresa = usuario.rol === 'EMPRESA';
  const tiene = Boolean(usuario.foto);

  async function alElegir(e) {
    const archivo = e.target.files[0];
    e.target.value = '';
    if (!archivo) return;
    if (!TIPOS.includes(archivo.type)) return setError('La imagen debe ser JPG, PNG o WebP.');
    setError(null);
    setSubiendo(true);
    try {
      const preparada = await prepararImagen(archivo, esEmpresa ? 'encajar' : 'recortar').catch(() => archivo);
      if (preparada.size > 2 * MB) throw new Error('La imagen supera los 2 MB.');
      setUsuario(await subirFoto(preparada));
      toast(tiene ? 'Foto de perfil cambiada.' : 'Foto de perfil añadida.');
    } catch (err) {
      setError(err.detalles?.imagen || err.message);
    } finally {
      setSubiendo(false);
    }
  }

  async function quitar() {
    setQuitando(true);
    try {
      setUsuario(await quitarFoto());
      setConfirmar(false);
      toast('Foto de perfil eliminada.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setQuitando(false);
    }
  }

  return (
    <section className="tarjeta">
      <h2 className="tarjeta__titulo">{esEmpresa ? 'Logo de la empresa' : 'Foto de perfil'}</h2>
      <div className="foto-perfil">
        {esEmpresa
          ? <LogoEmpresa empresa={{ id: usuario.empresaId, nombre: usuario.nombre, foto: usuario.foto }} tamano={88} />
          : <Avatar usuario={usuario} tamano={88} />}
        <div className="foto-perfil__texto">
          <strong>{tiene ? (esEmpresa ? 'Tu empresa tiene logo' : 'Tienes foto de perfil') : (esEmpresa ? 'Tu empresa todavía no tiene logo' : 'Todavía no tienes foto de perfil')}</strong>
          <span>JPG, PNG o WebP. {esEmpresa ? 'Aparece en tu ficha, en el mapa de empresas y en tus ofertas.' : 'La verán las empresas en tu perfil y en sus candidatos.'}</span>
        </div>
        <div className="foto-perfil__acciones">
          <input ref={entrada} type="file" accept={TIPOS.join(',')} className="visualmente-oculto" onChange={alElegir} aria-label="Elegir imagen" tabIndex={-1} />
          <Boton variante={tiene ? 'secundario' : 'primario'} tamano="pequeno" onClick={() => entrada.current.click()} disabled={subiendo}>
            <Icono nombre="camara" tamano={16} /> {subiendo ? 'Subiendo…' : tiene ? 'Cambiar' : 'Subir imagen'}
          </Boton>
          {tiene && (
            <Boton variante="peligro" tamano="pequeno" onClick={() => setConfirmar(true)} disabled={subiendo}>
              <Icono nombre="papelera" tamano={16} /> Quitar
            </Boton>
          )}
        </div>
      </div>
      {error && <p className="campo__error" role="alert">{error}</p>}
      {confirmar && (
        <ModalConfirmar titulo={esEmpresa ? 'Quitar el logo' : 'Quitar la foto de perfil'} onCerrar={() => setConfirmar(false)} onConfirmar={quitar} enviando={quitando}>
          <p>{esEmpresa ? 'Se mostrarán las iniciales de la empresa en su lugar.' : 'Se mostrarán tus iniciales en su lugar.'} ¿Quieres quitarla?</p>
        </ModalConfirmar>
      )}
    </section>
  );
}

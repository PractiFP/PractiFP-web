// Chat de una candidatura entre la empresa y el alumno, en una ventana modal.
// Mientras está abierto, pregunta cada pocos segundos si hay mensajes nuevos.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { obtenerMensajes, enviarMensaje, avisarMensajesLeidos } from '../services/mensajesService.js';
import Modal from './Modal.jsx';
import Avatar from './Avatar.jsx';
import LogoEmpresa from './LogoEmpresa.jsx';
import Icono from './Icono.jsx';
import Cargando from './Cargando.jsx';
import MensajeError from './MensajeError.jsx';

const CADA_MS = 5000;
const TEXTO_MAX = 2000;

const hora = (iso) => new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
const dia = (iso) => new Date(iso).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

/**
 * @param {number} candidaturaId
 * @param {string} titulo  Texto de la cabecera (nombre de la otra parte)
 * @param {Function} onCerrar
 * @param {Function} [onLeidos]  Se llama al abrir el chat (los mensajes recibidos quedan leídos)
 */
export default function ChatCandidatura({ candidaturaId, titulo, onCerrar, onLeidos }) {
  const { usuario } = useAuth();
  const [candidatura, setCandidatura] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [error, setError] = useState(null);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const lista = useRef(null);
  const ultimoId = useRef(0);
  const avisado = useRef(false);
  // Función estable: si el padre se vuelve a pintar, la ventana no pierde el foco
  const alCerrar = useRef(onCerrar);
  alCerrar.current = onCerrar;
  const cerrar = useCallback(() => alCerrar.current(), []);

  const anadir = useCallback((nuevos) => {
    if (!nuevos.length) return;
    setMensajes((actuales) => {
      const ids = new Set(actuales.map((m) => m.id));
      return [...actuales, ...nuevos.filter((m) => !ids.has(m.id))];
    });
    ultimoId.current = Math.max(ultimoId.current, ...nuevos.map((m) => m.id));
  }, []);

  // Primera carga y, después, consulta periódica de mensajes nuevos
  useEffect(() => {
    let vivo = true;
    let temporizador;
    const controlador = new AbortController();
    async function consultar() {
      try {
        const datos = await obtenerMensajes(candidaturaId, ultimoId.current, { signal: controlador.signal });
        if (!vivo) return;
        setCandidatura(datos.candidatura);
        anadir(datos.mensajes);
        setError(null);
        const recibidos = datos.mensajes.some((m) => m.autor !== usuario.rol && !m.leido);
        if (!avisado.current || recibidos) {
          avisado.current = true;
          onLeidos?.();
          avisarMensajesLeidos();
        }
      } catch (err) {
        if (err.name !== 'AbortError' && vivo) setError(err);
      }
      if (vivo) temporizador = setTimeout(consultar, CADA_MS);
    }
    consultar();
    return () => { vivo = false; controlador.abort(); clearTimeout(temporizador); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidaturaId]);

  // Baja al último mensaje cuando llega uno nuevo
  useLayoutEffect(() => {
    if (lista.current) lista.current.scrollTop = lista.current.scrollHeight;
  }, [mensajes.length]);

  async function enviar(e) {
    e?.preventDefault();
    const limpio = texto.trim();
    if (!limpio || enviando) return;
    setEnviando(true);
    try {
      anadir([await enviarMensaje(candidaturaId, limpio)]);
      setTexto('');
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setEnviando(false);
    }
  }

  // Intro envía; Mayús + Intro hace un salto de línea
  const alPulsar = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) enviar(e);
  };

  const soyEmpresa = usuario.rol === 'EMPRESA';
  const otro = candidatura && (soyEmpresa
    ? { nombre: `${candidatura.alumno.nombre} ${candidatura.alumno.apellidos}`, enlace: `/alumnos/${candidatura.alumno.id}` }
    : { nombre: candidatura.empresa.nombre, enlace: `/empresas/${candidatura.empresa.id}` });

  return (
    <Modal titulo={titulo} onCerrar={cerrar} ancho="chat">
      {candidatura && (
        <div className="chat__contexto">
          {soyEmpresa
            ? <Avatar usuario={{ rol: 'ALUMNO', nombre: otro.nombre, foto: candidatura.alumno.foto }} tamano={36} />
            : <LogoEmpresa empresa={candidatura.empresa} tamano={36} />}
          <div>
            <Link to={otro.enlace} className="enlace-fuerte" onClick={cerrar}>{otro.nombre}</Link>
            <span className="texto-suave texto-pequeno">Candidatura a <Link to={`/ofertas/${candidatura.oferta.id}`} onClick={cerrar}>{candidatura.oferta.titulo}</Link></span>
          </div>
        </div>
      )}

      <div className="chat__mensajes" ref={lista} role="log" aria-live="polite" aria-label="Mensajes">
        {!candidatura && !error && <Cargando texto="Cargando la conversación…" />}
        {candidatura && !mensajes.length && (
          <p className="chat__vacio">
            {soyEmpresa ? 'Escribe al candidato para concertar una entrevista o resolver dudas.' : 'Todavía no hay mensajes. Puedes escribir a la empresa si tienes alguna duda sobre la oferta.'}
          </p>
        )}
        {mensajes.map((m, i) => {
          const mio = m.autor === usuario.rol;
          const nuevoDia = i === 0 || dia(mensajes[i - 1].fecha) !== dia(m.fecha);
          return (
            <div key={m.id} className="chat__bloque">
              {nuevoDia && <p className="chat__dia">{dia(m.fecha)}</p>}
              <div className={`chat__burbuja ${mio ? 'chat__burbuja--mia' : ''}`}>
                <span className="visualmente-oculto">{mio ? 'Tú' : otro?.nombre}: </span>
                <p>{m.texto}</p>
                <span className="chat__hora">
                  {hora(m.fecha)}
                  {mio && <span title={m.leido ? 'Leído' : 'Enviado'}><Icono nombre="check" tamano={13} className={m.leido ? 'chat__leido' : ''} /><span className="visualmente-oculto">{m.leido ? ' (leído)' : ' (enviado)'}</span></span>}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {error && <MensajeError mensaje={error.message} />}

      <form className="chat__escribir" onSubmit={enviar}>
        <label htmlFor={`chat-${candidaturaId}`} className="visualmente-oculto">Mensaje</label>
        <textarea id={`chat-${candidaturaId}`} className="entrada" rows={2} maxLength={TEXTO_MAX} value={texto}
          onChange={(e) => setTexto(e.target.value)} onKeyDown={alPulsar} placeholder="Escribe un mensaje…" disabled={!candidatura} />
        <button type="submit" className="boton boton--primario boton--icono" disabled={!texto.trim() || enviando || !candidatura} aria-label="Enviar mensaje" title="Enviar (Intro)">
          <Icono nombre="enviar" />
        </button>
      </form>
    </Modal>
  );
}

// Consultas sobre MENSAJES (chat de cada candidatura entre la empresa y el alumno).
import { query } from '../config/db.js';

/** Datos de la candidatura que se muestran en la cabecera del chat y sirven para comprobar el acceso. */
export async function contexto(candidaturaId) {
  const [f] = await query(
    `SELECT c.id, c.estado, c.alumno_id AS alumnoId,
            o.id AS ofertaId, o.titulo AS ofertaTitulo, o.empresa_id AS empresaId,
            a.nombre AS alumnoNombre, a.apellidos AS alumnoApellidos, ua.foto AS alumnoFoto,
            e.nombre AS empresaNombre, ue.foto AS empresaFoto
       FROM CANDIDATURAS c
       JOIN OFERTAS o   ON o.id = c.oferta_id
       JOIN ALUMNOS a   ON a.id = c.alumno_id
       JOIN USUARIOS ua ON ua.id = a.usuario_id
       JOIN EMPRESAS e  ON e.id = o.empresa_id
       JOIN USUARIOS ue ON ue.id = e.usuario_id
      WHERE c.id = ?`,
    [candidaturaId]
  );
  if (!f) return null;
  return {
    id: f.id,
    estado: f.estado,
    oferta: { id: f.ofertaId, titulo: f.ofertaTitulo },
    alumno: { id: f.alumnoId, nombre: f.alumnoNombre, apellidos: f.alumnoApellidos, foto: f.alumnoFoto ?? null },
    empresa: { id: f.empresaId, nombre: f.empresaNombre, foto: f.empresaFoto ?? null },
  };
}

// La fecha se guarda en UTC y se envía en formato ISO, para que cada navegador la muestre en su hora local
const aMensaje = (m) => ({ ...m, fecha: `${String(m.fecha).replace(' ', 'T')}Z`, leido: Boolean(m.leido) });

/** Mensajes de la candidatura en orden; con `desde`, solo los posteriores a ese id. */
export async function listar(candidaturaId, desde = 0) {
  const filas = await query(
    `SELECT id, autor, texto, fecha, leido FROM MENSAJES
      WHERE candidatura_id = ? AND id > ? ORDER BY id LIMIT 500`,
    [candidaturaId, desde]
  );
  return filas.map(aMensaje);
}

export async function crear(candidaturaId, autor, texto) {
  const r = await query('INSERT INTO MENSAJES (candidatura_id, autor, texto, fecha) VALUES (?, ?, ?, UTC_TIMESTAMP())', [candidaturaId, autor, texto]);
  const [m] = await query('SELECT id, autor, texto, fecha, leido FROM MENSAJES WHERE id = ?', [r.insertId]);
  return aMensaje(m);
}

/** Marca como leídos los mensajes que ha escrito la otra parte. */
export async function marcarLeidos(candidaturaId, autorDeLaOtraParte) {
  await query('UPDATE MENSAJES SET leido = TRUE WHERE candidatura_id = ? AND autor = ? AND leido = FALSE', [candidaturaId, autorDeLaOtraParte]);
}

/** Mensajes sin leer que tiene el usuario en todas sus candidaturas. */
export async function contarSinLeer(usuario) {
  const [fila] = usuario.rol === 'EMPRESA'
    ? await query(
      `SELECT COUNT(*) AS n FROM MENSAJES m JOIN CANDIDATURAS c ON c.id = m.candidatura_id JOIN OFERTAS o ON o.id = c.oferta_id
        WHERE o.empresa_id = ? AND m.autor = 'ALUMNO' AND m.leido = FALSE`,
      [usuario.empresaId])
    : await query(
      `SELECT COUNT(*) AS n FROM MENSAJES m JOIN CANDIDATURAS c ON c.id = m.candidatura_id
        WHERE c.alumno_id = ? AND m.autor = 'EMPRESA' AND m.leido = FALSE`,
      [usuario.alumnoId]);
  return fila.n;
}

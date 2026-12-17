// Página de ayuda: preguntas frecuentes para alumnos y empresas.
// Las respuestas describen solo lo que la aplicación hace de verdad; si cambia una función, actualiza su respuesta.
import { Link } from 'react-router-dom';
import { RESPONSABLE } from '../config/legal.js';

const SECCIONES = [
  {
    titulo: 'Cuenta y acceso',
    preguntas: [
      ['¿Cómo me registro?', <>En <Link to="/registro">Crear cuenta</Link> elige si eres alumno o empresa, rellena tus datos y acepta la política de privacidad. Al terminar entras directamente a tu panel.</>],
      ['He olvidado mi contraseña', <>En <Link to="/login">Iniciar sesión</Link> pulsa «¿Has olvidado tu contraseña?» y escribe tu correo. Te llegará un enlace para elegir otra; caduca en una hora y solo se puede usar una vez. Si no lo ves, mira en la carpeta de correo no deseado.</>],
      ['¿Cómo cambio mi correo o mi contraseña?', <>Desde tu panel, en <strong>Configuración</strong>. Te pedirá tu contraseña actual. Al cambiar la contraseña se cierra la sesión en tus otros dispositivos.</>],
      ['Me dice que mi cuenta está desactivada', <>La administración de PractiFP ha desactivado la cuenta. Escríbenos al correo que aparece al final de esta página para saber el motivo.</>],
      ['¿Puedo ver la web en modo oscuro?', <>Sí. El botón con el círculo, el sol o la luna de la cabecera cambia entre el tema de tu dispositivo, el claro y el oscuro. Se recuerda en ese navegador.</>],
    ],
  },
  {
    titulo: 'Si eres alumno',
    preguntas: [
      ['¿Cómo busco prácticas?', <>En <Link to="/ofertas">Buscar ofertas</Link> puedes filtrar por ciclo, localidad, modalidad, remuneración, empresa y tecnologías. En <Link to="/empresas">Empresas</Link> las ves también en un mapa.</>],
      ['¿Qué necesito para inscribirme en una oferta?', <>Tener la sesión iniciada como alumno y pulsar «Inscribirme en la oferta» en su ficha. Antes conviene completar tu perfil: currículum en PDF, tecnologías que conoces y proyectos del portfolio. Así la empresa puede valorarte mejor.</>],
      ['¿Puedo ver el proceso de selección antes de inscribirme?', <>Sí. Si la empresa lo ha preparado, la ficha de la oferta muestra sus fases (por ejemplo, revisión de currículum, prueba técnica y entrevista).</>],
      ['¿Cómo sé en qué punto está mi candidatura?', <>En tu panel, en <strong>Mis candidaturas</strong>. Verás el estado (enviada, revisada, entrevista, aceptada o rechazada) y la fase del proceso en la que estás. La empresa lo va actualizando.</>],
      ['¿Puedo hablar con la empresa?', <>Sí, cada candidatura tiene un chat con la empresa: pulsa «Escribir a la empresa» o «Ver mensajes» en Mis candidaturas. Cuando la empresa te escribe, lo verás también en el resumen de tu panel.</>],
      ['¿Puedo retirar una candidatura?', <>Por ahora no se puede retirar desde la web. Si ya no te interesa, avisa a la empresa por el chat de esa candidatura.</>],
      ['¿Qué requisitos tiene el currículum?', <>Un archivo PDF de 4 MB como máximo. Lo subes y lo cambias en <strong>Mi perfil</strong>.</>],
      ['¿Quién puede ver mi currículum?', <>Solo tú, la administración de PractiFP y las empresas de las ofertas en las que te has inscrito. Tu perfil público (nombre, ciclo, centro, tecnologías y proyectos) sí lo puede ver cualquiera, pero tu correo no.</>],
      ['¿Cómo valoro una empresa?', <>Cuando una empresa acepta tu candidatura, en Mis candidaturas aparece «Valorar». La valoración se publica en la ficha de la empresa después de que la revise la administración. Solo puedes valorar cada empresa una vez.</>],
      ['¿Para qué sirven los favoritos?', <>Para guardar ofertas y volver a ellas más tarde. Pulsa el corazón en una oferta y la tendrás en <strong>Mis favoritos</strong>.</>],
    ],
  },
  {
    titulo: 'Si eres una empresa',
    preguntas: [
      ['¿Cómo publico una oferta?', <>En tu panel, en <strong>Crear oferta</strong>: ciclo, localidad, modalidad, plazas, remuneración, fecha límite y tecnologías obligatorias o valoradas. Después puedes editarla, desactivarla para que no admita inscripciones o eliminarla desde <strong>Mis ofertas</strong>.</>],
      ['¿Qué es el proceso de selección?', <>Las fases por las que pasa un candidato en una oferta. Las defines en <strong>Procesos de selección</strong> y los alumnos las ven en la ficha de la oferta antes de inscribirse.</>],
      ['¿Cómo gestiono a los candidatos?', <>En <strong>Candidatos</strong> ves a los alumnos inscritos con su currículum y cuántas de las tecnologías pedidas conocen. Desde ahí cambias su estado y la fase del proceso, y puedes escribirles por el chat. El alumno ve los cambios en su panel.</>],
      ['¿Qué significa «Verificada»?', <>Que la administración de PractiFP ha comprobado que la empresa es real. Las empresas sin verificar pueden publicar ofertas igualmente, pero aparecen como «Sin verificar».</>],
      ['¿Cómo aparezco en el mapa de empresas?', <>En <strong>Perfil de empresa</strong>, escribe la dirección y elige una de las sugerencias: la localidad y el marcador del mapa se rellenan solos. Allí también puedes añadir tu logo, la descripción, la web y el teléfono.</>],
      ['¿Puedo responder a una valoración?', <>No. Las valoraciones las escriben los alumnos aceptados y las revisa la administración antes de publicarlas. Puedes verlas en <strong>Valoraciones</strong>. Si crees que una incumple las normas, escríbenos.</>],
    ],
  },
  {
    titulo: 'Tus datos',
    preguntas: [
      ['¿Puedo descargar mis datos?', <>Sí, en <strong>Configuración → Descargar mis datos</strong> obtienes un archivo con todo lo que PractiFP guarda de tu cuenta.</>],
      ['¿Cómo elimino mi cuenta?', <>En <strong>Configuración → Eliminar mi cuenta</strong>, confirmando con tu contraseña. Se borran al momento tu perfil, tus archivos y tus candidaturas (o tus ofertas, si eres una empresa). No se puede deshacer.</>],
      ['¿Dónde está la política de privacidad?', <>En <Link to="/privacidad">Política de privacidad</Link>, también enlazada al pie de todas las páginas.</>],
    ],
  },
];

export default function Ayuda() {
  return (
    <div className="contenedor">
      <article className="tarjeta texto-legal ayuda">
        <h1>Ayuda</h1>
        <p className="texto-suave">Respuestas a las dudas más habituales sobre PractiFP.</p>

        {SECCIONES.map((s) => (
          <section key={s.titulo}>
            <h2>{s.titulo}</h2>
            {s.preguntas.map(([pregunta, respuesta]) => (
              <details key={pregunta} className="ayuda__pregunta">
                <summary>{pregunta}</summary>
                <p>{respuesta}</p>
              </details>
            ))}
          </section>
        ))}

        <h2>¿No encuentras la respuesta?</h2>
        <p>Escríbenos a <strong>{RESPONSABLE.email}</strong> y te ayudaremos.</p>
      </article>
    </div>
  );
}

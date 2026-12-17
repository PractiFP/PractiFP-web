// Botón de la cabecera que alterna el tema: automático → claro → oscuro.
import { useTema, TEMAS } from '../hooks/useTema.js';
import Icono from './Icono.jsx';

const INFO = {
  auto: { icono: 'contraste', texto: 'automático (el del sistema)' },
  claro: { icono: 'sol', texto: 'claro' },
  oscuro: { icono: 'luna', texto: 'oscuro' },
};

export default function BotonTema() {
  const [tema, setTema] = useTema();
  const siguiente = TEMAS[(TEMAS.indexOf(tema) + 1) % TEMAS.length];
  const etiqueta = `Tema ${INFO[tema].texto}. Cambiar a ${INFO[siguiente].texto}`;
  return (
    <button type="button" className="boton boton--fantasma boton--icono" onClick={() => setTema(siguiente)}
      aria-label={etiqueta} title={etiqueta}>
      <Icono nombre={INFO[tema].icono} />
    </button>
  );
}

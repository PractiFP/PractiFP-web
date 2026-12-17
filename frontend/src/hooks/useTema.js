// Tema de la web: 'auto' (el del sistema), 'claro' u 'oscuro'.
// La elección se guarda en el navegador; public/tema.js la aplica al cargar la página.
import { useState } from 'react';

const CLAVE = 'practifp-tema';
export const TEMAS = ['auto', 'claro', 'oscuro'];

function leer() {
  try {
    const t = localStorage.getItem(CLAVE);
    return TEMAS.includes(t) ? t : 'auto';
  } catch { return 'auto'; }
}

export function useTema() {
  const [tema, setTemaEstado] = useState(leer);

  function setTema(nuevo) {
    const raiz = document.documentElement;
    if (nuevo === 'auto') delete raiz.dataset.tema;
    else raiz.dataset.tema = nuevo;
    try {
      if (nuevo === 'auto') localStorage.removeItem(CLAVE);
      else localStorage.setItem(CLAVE, nuevo);
    } catch { /* almacenamiento no disponible: el cambio dura hasta recargar */ }
    setTemaEstado(nuevo);
  }

  return [tema, setTema];
}

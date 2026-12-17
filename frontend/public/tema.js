// Aplica el tema elegido (claro u oscuro) antes de que se pinte la página, para que no parpadee.
// Sin elección guardada, la web sigue el tema del sistema (ver styles/variables.css).
try {
  var tema = localStorage.getItem('practifp-tema');
  if (tema === 'claro' || tema === 'oscuro') document.documentElement.dataset.tema = tema;
} catch (e) { /* almacenamiento no disponible: se usa el tema del sistema */ }

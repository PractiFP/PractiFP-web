// Permite guardar en caché respuestas públicas que son iguales para todos los usuarios
// (catálogos). En Vercel las sirve su red de distribución (CDN) sin ejecutar la API ni
// consultar la base de datos; "stale-while-revalidate" sirve la copia guardada mientras
// se actualiza en segundo plano.
export const cachePublica = (segundosCdn, segundosNavegador = 60) => (req, res, next) => {
  res.set('Cache-Control', `public, max-age=${segundosNavegador}, s-maxage=${segundosCdn}, stale-while-revalidate=${segundosCdn * 24}`);
  next();
};

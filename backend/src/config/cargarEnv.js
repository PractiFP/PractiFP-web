// Lee el archivo .env (si existe) con la función propia de Node, sin librerías.
// Las variables que ya existen (por ejemplo las de Vercel) tienen prioridad y no se sobrescriben.
// Para usar otro archivo, indícalo en ARCHIVO_ENV (por ejemplo ARCHIVO_ENV=.env.tidb npm run db:reset).
// DOTENV_CONFIG_PATH se sigue aceptando por compatibilidad con la documentación anterior.
const elegido = process.env.ARCHIVO_ENV || process.env.DOTENV_CONFIG_PATH;
try {
  process.loadEnvFile(elegido || '.env');
} catch (err) {
  // Sin .env se usan solo las variables del sistema; pero si se pidió un archivo concreto, debe existir
  if (err.code !== 'ENOENT' || elegido) throw err;
}

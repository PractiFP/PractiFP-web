// Comprobaciones de imágenes subidas (proyectos y fotos de perfil).

/** Comprueba la "firma" del archivo: no basta con el tipo que declara el navegador. */
export function esImagenValida(b) {
  const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP';
  return jpg || png || webp;
}

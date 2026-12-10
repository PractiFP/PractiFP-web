import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciar, terminar, api, entrar, formulario, pngDePrueba } from './ayuda.js';

let lucia, carlos, nubalia, turia, png;
before(async () => {
  await iniciar();
  [lucia, carlos, nubalia, turia] = await Promise.all(['lucia', 'carlos', 'nubalia', 'turia'].map(entrar));
  png = await pngDePrueba();
});
after(terminar);

const conFoto = (contenido, tipo = 'image/png') => formulario({}, { campo: 'imagen', contenido, tipo, nombre: 'foto.png' });

describe('Foto de perfil', () => {
  let foto;
  it('el alumno sube su foto y aparece en su sesión', async () => {
    const r = await api('PUT', '/cuenta/foto', { token: lucia, cuerpo: conFoto(png) });
    assert.equal(r.status, 200);
    assert.match(r.data.foto, /^foto_\d+_[0-9a-f]{16}\.png$/);
    foto = r.data.foto;
    assert.equal((await api('GET', '/auth/yo', { token: lucia })).data.foto, foto);
  });
  it('la foto se puede ver sin sesión y se guarda en caché', async () => {
    const r = await api('GET', `/fotos/${foto}`, { binario: true });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-type'), 'image/png');
    assert.match(r.headers.get('cache-control'), /immutable/);
    assert.ok(r.buffer.equals(png));
  });
  it('rechaza archivos que no son imágenes y nombres no válidos', async () => {
    assert.equal((await api('PUT', '/cuenta/foto', { token: lucia, cuerpo: conFoto(Buffer.from('no soy una imagen')) })).status, 400);
    assert.equal((await api('PUT', '/cuenta/foto', { token: lucia, cuerpo: formulario({}) })).status, 400);
    assert.equal((await api('PUT', '/cuenta/foto', { cuerpo: conFoto(png) })).status, 401);
    assert.equal((await api('GET', '/fotos/..%2F..%2Fpackage.json')).status, 404);
    assert.equal((await api('GET', '/fotos/cv_1_0123456789abcdef.pdf')).status, 404);
  });
  it('al cambiar la foto se borra la anterior', async () => {
    const r = await api('PUT', '/cuenta/foto', { token: lucia, cuerpo: conFoto(png) });
    assert.notEqual(r.data.foto, foto);
    assert.equal((await api('GET', `/fotos/${foto}`)).status, 404);
    foto = r.data.foto;
  });
  it('la empresa sube su logo y aparece en el listado y en su ficha', async () => {
    const r = await api('PUT', '/cuenta/foto', { token: nubalia, cuerpo: conFoto(png) });
    assert.equal(r.status, 200);
    const lista = await api('GET', '/empresas');
    assert.equal(lista.data.empresas.find((e) => e.id === 1).foto, r.data.foto);
    assert.equal((await api('GET', '/empresas/1')).data.foto, r.data.foto);
  });
  it('la foto del alumno aparece en su perfil público y en la lista de candidatos', async () => {
    assert.equal((await api('GET', '/alumnos/1')).data.foto, foto);
    const { data } = await api('GET', '/empresas/yo/candidaturas', { token: nubalia });
    assert.equal(data.find((c) => c.alumno.id === 1).alumno.foto, foto);
  });
  it('se puede quitar la foto', async () => {
    const r = await api('DELETE', '/cuenta/foto', { token: lucia });
    assert.equal(r.status, 200);
    assert.equal(r.data.foto, null);
    assert.equal((await api('GET', `/fotos/${foto}`)).status, 404);
  });
});

describe('Chat entre la empresa y sus candidatos', () => {
  let candidatura;
  before(async () => {
    const { data } = await api('GET', '/empresas/yo/candidaturas', { token: nubalia });
    candidatura = data.find((c) => c.alumno.id === 1);
  });

  it('la empresa escribe al candidato', async () => {
    const r = await api('POST', `/candidaturas/${candidatura.id}/mensajes`, { token: nubalia, cuerpo: { texto: '  Hola, Lucía. ¿Puedes el martes?  ' } });
    assert.equal(r.status, 201);
    assert.equal(r.data.texto, 'Hola, Lucía. ¿Puedes el martes?');
    assert.equal(r.data.autor, 'EMPRESA');
  });
  it('el alumno ve el mensaje sin leer y, al abrir el chat, queda leído', async () => {
    const mias = await api('GET', '/alumnos/yo/candidaturas', { token: lucia });
    assert.deepEqual(mias.data.find((c) => c.id === candidatura.id).mensajes, { total: 1, sinLeer: 1 });
    assert.equal((await api('GET', '/candidaturas/mensajes/sin-leer', { token: lucia })).data.sinLeer, 1);

    const chat = await api('GET', `/candidaturas/${candidatura.id}/mensajes`, { token: lucia });
    assert.equal(chat.status, 200);
    assert.equal(chat.data.mensajes.length, 1);
    assert.equal(chat.data.candidatura.empresa.id, 1);
    assert.equal((await api('GET', '/candidaturas/mensajes/sin-leer', { token: lucia })).data.sinLeer, 0);
  });
  it('el alumno responde y la empresa ve la respuesta como no leída', async () => {
    const r = await api('POST', `/candidaturas/${candidatura.id}/mensajes`, { token: lucia, cuerpo: { texto: 'Sí, perfecto.' } });
    assert.equal(r.status, 201);
    const { data } = await api('GET', '/empresas/yo/candidaturas', { token: nubalia });
    assert.deepEqual(data.find((c) => c.id === candidatura.id).mensajes, { total: 2, sinLeer: 1 });
  });
  it('con ?desde solo devuelve los mensajes nuevos', async () => {
    const todos = await api('GET', `/candidaturas/${candidatura.id}/mensajes`, { token: nubalia });
    const nuevos = await api('GET', `/candidaturas/${candidatura.id}/mensajes?desde=${todos.data.mensajes[0].id}`, { token: nubalia });
    assert.deepEqual(nuevos.data.mensajes.map((m) => m.texto), ['Sí, perfecto.']);
  });
  it('nadie más puede leer ni escribir en la conversación', async () => {
    assert.equal((await api('GET', `/candidaturas/${candidatura.id}/mensajes`, { token: turia })).status, 404);
    assert.equal((await api('GET', `/candidaturas/${candidatura.id}/mensajes`, { token: carlos })).status, 404);
    assert.equal((await api('POST', `/candidaturas/${candidatura.id}/mensajes`, { token: turia, cuerpo: { texto: 'Hola' } })).status, 404);
    assert.equal((await api('GET', `/candidaturas/${candidatura.id}/mensajes`)).status, 401);
  });
  it('valida el texto', async () => {
    assert.equal((await api('POST', `/candidaturas/${candidatura.id}/mensajes`, { token: nubalia, cuerpo: { texto: '   ' } })).status, 400);
    assert.equal((await api('POST', `/candidaturas/${candidatura.id}/mensajes`, { token: nubalia, cuerpo: { texto: 'x'.repeat(2001) } })).status, 400);
    assert.equal((await api('POST', `/candidaturas/${candidatura.id}/mensajes`, { token: nubalia, cuerpo: { texto: { a: 1 } } })).status, 400);
  });
  it('los mensajes propios se incluyen en "Descargar mis datos"', async () => {
    const r = await api('GET', '/cuenta/datos', { token: lucia });
    assert.deepEqual(r.data.mensajesEnviados.map((m) => m.texto), ['Sí, perfecto.']);
  });
});

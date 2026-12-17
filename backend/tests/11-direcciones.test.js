import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciar, terminar, api, entrar } from './ayuda.js';

// CartoCiudad se simula: las pruebas no dependen de Internet.
// Los datos siguen el formato de respuestas reales del servicio.
const fetchReal = globalThis.fetch;
let respuesta;
let consultas = [];
const portal = { id: '01.41.G41_1', type: 'portal', tip_via: 'AVENIDA', address: 'AVENIDA CONSTITUCION (DE LA) 20, Sevilla', muni: 'Sevilla', poblacion: 'Sevilla', province: 'Sevilla', postalCode: '41001', lat: 37.38594784454645, lng: -5.994142844760804 };
const calle = { ...portal, id: '410910003870', type: 'callejero', address: 'AVENIDA CONSTITUCION (LA), Sevilla', postalCode: '41001 41004', lat: 0, lng: 0 };
const poligono = { id: 'BTN_1', type: 'toponimo', tip_via: 'Zona industrial', address: 'Polígono Industrial Carretera de la Isla, Pol. Ind. La Isla (Dos Hermanas)', muni: 'Dos Hermanas', poblacion: 'Pol. Ind. La Isla', province: 'Sevilla', postalCode: '41703', lat: 37.283, lng: -5.994 };

let nubalia, lucia, formatearDireccion;
before(async () => {
  globalThis.fetch = async (url, opciones) => {
    if (!String(url).startsWith('https://www.cartociudad.es/')) return fetchReal(url, opciones);
    consultas.push(new URL(url));
    if (respuesta instanceof Error) throw respuesta;
    return new Response(JSON.stringify(respuesta));
  };
  ({ formatearDireccion } = await import('../src/services/direccionService.js'));
  await iniciar();
  [nubalia, lucia] = await Promise.all(['nubalia', 'lucia'].map(entrar));
});
after(async () => { globalThis.fetch = fetchReal; await terminar(); });

describe('Buscador de direcciones', () => {
  it('solo lo pueden usar las empresas', async () => {
    assert.equal((await api('GET', '/direcciones?q=calle')).status, 401);
    assert.equal((await api('GET', '/direcciones?q=calle', { token: lucia })).status, 403);
  });
  it('devuelve sugerencias sin duplicados ni tipos que no son direcciones', async () => {
    respuesta = [portal, { ...portal, id: 'otro' }, calle, poligono, { ...poligono, id: 'CMT', type: 'expendeduria' }, { ...poligono, id: 'sin', lat: 0, lng: 0 }];
    const r = await api('GET', '/direcciones?q=avenida%20constitucion', { token: nubalia });
    assert.equal(r.status, 200);
    assert.deepEqual(r.data.map((d) => d.tipo), ['portal', 'callejero', 'toponimo']);
    assert.deepEqual(r.data[0], { id: '01.41.G41_1', tipo: 'portal', direccion: 'Avenida de la Constitucion 20', localidad: 'Sevilla', detalle: '41001 Sevilla', latitud: 37.385948, longitud: -5.994143 });
    assert.equal(r.data[1].latitud, null); // nunca 0,0
    assert.equal(r.data[2].detalle, '41703 Pol. Ind. La Isla, Dos Hermanas, Sevilla');
  });
  it('no consulta el servicio con textos muy cortos', async () => {
    consultas = [];
    assert.deepEqual((await api('GET', '/direcciones?q=ca', { token: nubalia })).data, []);
    assert.deepEqual((await api('GET', '/direcciones?q[]=calle', { token: nubalia })).data, []);
    assert.equal(consultas.length, 0);
  });
  it('sitúa una calle sin número', async () => {
    respuesta = { ...calle, lat: 37.38528187, lng: -5.99391795 };
    const r = await api('GET', '/direcciones/calles/410910003870', { token: nubalia });
    assert.deepEqual(r.data, { latitud: 37.385282, longitud: -5.993918 });
    assert.equal((await api('GET', '/direcciones/calles/abc', { token: nubalia })).status, 400);
    respuesta = calle;
    assert.equal((await api('GET', '/direcciones/calles/1', { token: nubalia })).status, 404);
  });
  it('avisa con un mensaje claro si el servicio no responde', async () => {
    respuesta = new Error('caído');
    const r = await api('GET', '/direcciones?q=calle%20goya', { token: nubalia });
    assert.equal(r.status, 502);
    assert.match(r.error.mensaje, /mapa/);
  });
  it('escribe las direcciones de forma legible', () => {
    assert.equal(formatearDireccion('CALLE GOYA 47, Madrid', 'CALLE'), 'Calle Goya 47');
    assert.equal(formatearDireccion('AVENIDA AVENIDA CONSTITUCION 21, Encinas de Abajo', 'AVENIDA'), 'Avenida Constitucion 21');
    assert.equal(formatearDireccion('CALLE ALFONSO XIII 5 A, Sevilla', 'CALLE'), 'Calle Alfonso XIII 5 A');
    assert.equal(formatearDireccion('CALLE ALCALÁ DEL VALLE 20 acc1, Alcalá de Guadaíra', 'CALLE'), 'Calle Alcalá del Valle 20 acc1');
  });
});

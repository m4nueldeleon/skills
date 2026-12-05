import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { urlPermitida } from '../instalador/lib/descargas.mjs';
import { rutaSegura, verificarManifiesto } from '../instalador/lib/manifiesto.mjs';
import { urlDeEfecto } from '../instalador/lib/efectos.mjs';
import { urlFuente } from '../instalador/pasos/fuentes.mjs';
import { efectoValido } from '../instalador/pasos/sonidos.mjs';

const leer = (nombre) => JSON.parse(fs.readFileSync(new URL(`../instalador/${nombre}`, import.meta.url), 'utf8'));
const SHA = /^[0-9a-f]{64}$/;

test('fuentes.json: commit fijo, SHA-256 y licencia libre en cada archivo', () => {
  const r = leer('fuentes.json');
  assert.match(r.commit, /^[0-9a-f]{40}$/);
  assert.ok(r.archivos.length >= 10);
  for (const a of r.archivos) {
    assert.match(a.sha256, SHA, a.ruta);
    assert.ok(['OFL-1.1', 'Apache-2.0'].includes(a.licencia), a.ruta);
    assert.match(a.archivo_licencia.sha256, SHA, a.ruta);
    assert.ok(a.ruta.endsWith('.ttf'));
  }
  const url = urlFuente(r, 'ofl/archivo/Archivo[wdth,wght].ttf');
  assert.equal(url, `https://raw.githubusercontent.com/google/fonts/${r.commit}/ofl/archivo/Archivo%5Bwdth%2Cwght%5D.ttf`);
  assert.doesNotThrow(() => urlPermitida(url));
});

test('sfx-mixkit.json: cada efecto con su receta; los que no tienen ID se listan, no se inventan', () => {
  const r = leer('sfx-mixkit.json');
  const ids = r.efectos.filter((e) => e.mixkit_id);
  assert.ok(ids.length >= 25);
  for (const e of r.efectos) {
    assert.match(e.sha256_fuente, SHA, e.archivo);
    assert.ok(e.duracion_s > 0 && e.inicio_s >= 0, e.archivo);
    assert.ok(e.mixkit_id === null || /^\d+$/.test(e.mixkit_id), e.archivo);
    assert.ok(['wav', 'mp3'].includes(e.formato_fuente));
  }
  for (const e of ids) assert.ok(efectoValido(e), e.archivo);
  assert.equal(efectoValido({ ...ids[0], mixkit_id: '1/../2' }), false);
  assert.equal(efectoValido({ ...ids[0], archivo: '../../x.wav' }), false);
  const wav = ids.find((e) => e.formato_fuente === 'wav');
  assert.equal(urlDeEfecto(r, wav), `https://assets.mixkit.co/active_storage/sfx/${wav.mixkit_id}/${wav.mixkit_id}.wav`);
  assert.doesNotThrow(() => urlPermitida(urlDeEfecto(r, wav)));
});

test('solo se baja por https de los sitios de las recetas', () => {
  assert.throws(() => urlPermitida('http://assets.mixkit.co/x.wav'));
  assert.throws(() => urlPermitida('https://ejemplo.com/x.ttf'));
});

test('el manifiesto no acepta rutas que salgan de la carpeta y detecta faltantes y distintos', async () => {
  assert.equal(rutaSegura('fotos/a.jpg'), true);
  for (const mala of ['../a', '/etc/x', 'C:\\x', 'a/../../b', '']) assert.equal(rutaSegura(mala), false, mala);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifiesto-'));
  try {
    fs.writeFileSync(path.join(dir, 'a.txt'), 'hola');
    const sha = (await import('node:crypto')).createHash('sha256').update('hola').digest('hex');
    const v = await verificarManifiesto(dir, { archivos: [
      { ruta: 'a.txt', bytes: 4, sha256: sha },
      { ruta: 'b.txt', bytes: 1 },
      { ruta: 'a.txt', bytes: 4, sha256: 'f'.repeat(64) },
      { ruta: '../fuera', bytes: 1 },
    ] });
    assert.equal(v.revisados, 2);
    assert.deepEqual(v.faltan, ['b.txt']);
    assert.deepEqual(v.distintos, ['a.txt']);
    assert.deepEqual(v.invalidas, ['../fuera']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

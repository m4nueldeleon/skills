import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { esCarpetaAutopublicacion, esRevisor, validarEquipo } from '../scripts/lib/equipo.mjs';

const ejemplo = () => JSON.parse(fs.readFileSync(new URL('../instalador/equipo.ejemplo.json', import.meta.url), 'utf8'));

test('el ejemplo es válido y avisa que es el ejemplo', () => {
  const { errores, avisos } = validarEquipo(ejemplo());
  assert.deepEqual(errores, []);
  assert.ok(avisos.some((a) => /ejemplo/.test(a)));
});

test('sin carpeta que publica sola, sin revisores o con arroba mala no es válido', () => {
  const e = ejemplo();
  delete e.drive.carpeta_autopublicacion;
  e.roles.revisores = [];
  e.marca.arroba = 'TuCanal';
  e.marca.paleta.firma_oscuro = 'morado';
  e.kit.repo = 'https://github.com/x/y';
  e.drive.carpeta_id = 'https://drive.google.com/drive/folders/x';
  const { errores } = validarEquipo(e);
  for (const clave of ['carpeta_autopublicacion', 'revisores', 'arroba', 'paleta', 'kit.repo', 'carpeta_id']) {
    assert.ok(errores.some((x) => x.includes(clave)), `falta error de ${clave}`);
  }
  assert.ok(validarEquipo([]).errores.length);
  assert.ok(validarEquipo({ ...ejemplo(), version: 2 }).errores.some((x) => x.includes('version')));
});

test('el candado reconoce la carpeta que publica sola sin importar acentos, mayúsculas ni subcarpetas', () => {
  const e = { drive: { carpeta_autopublicacion: 'Publicación  Automática' } };
  assert.equal(esCarpetaAutopublicacion('/Drive/Equipo/PUBLICACION AUTOMATICA/video.mp4', e), true);
  assert.equal(esCarpetaAutopublicacion('/Drive/Equipo/publicación automática.', e), true, 'Windows ignora el punto final');
  assert.equal(esCarpetaAutopublicacion('/Drive/Equipo/entregas/video.mp4', e), false);
  assert.equal(esCarpetaAutopublicacion('/x', {}), false);
});

test('las rutas del kit no pueden salir del repositorio', () => {
  const e = ejemplo();
  e.kit.carpeta_plantilla = '../../..';
  e.kit.carpeta_adobe = '/etc';
  const { errores } = validarEquipo(e);
  assert.ok(errores.some((x) => x.includes('kit.carpeta_plantilla')));
  assert.ok(errores.some((x) => x.includes('kit.carpeta_adobe')));
  assert.ok(validarEquipo({ ...ejemplo(), kit: { repo: '-x/y' } }).errores.some((x) => x.includes('kit.repo')));
});

test('solo quien está en roles.revisores da el visto bueno', () => {
  const e = ejemplo();
  assert.equal(esRevisor('dirección de marca', e), true);
  assert.equal(esRevisor('Editor 1', e), false);
});

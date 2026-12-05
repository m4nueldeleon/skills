import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ejecutar } from '../scripts/lib/procesos.mjs';
import { copiarCarpeta } from '../instalador/pasos/carpeta.mjs';
import { nombreSistema, sistemaCumple } from '../scripts/lib/plataforma.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const instalar = (args) => ejecutar(process.execPath, [path.join(RAIZ, 'instalador', 'instalar.mjs'), ...args], { entorno: { NO_COLOR: '1' }, tiempoMs: 5 * 60 * 1000 });

test('--ayuda sale con 0 y una opción desconocida con 2', async () => {
  assert.equal((await instalar(['--ayuda'])).codigo, 0);
  assert.equal((await instalar(['--inventada'])).codigo, 2);
  assert.equal((await instalar(['--solo', '99'])).codigo, 2);
});

test('un equipo.json con errores detiene todo con 2', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'equipo-malo-'));
  try {
    const malo = path.join(dir, 'equipo.json');
    fs.writeFileSync(malo, JSON.stringify({ version: 1, marca: { arroba: 'sin-arroba' } }));
    const r = await instalar(['--revisar', '--equipo', malo, '--trabajo', path.join(dir, 'trabajo')]);
    assert.equal(r.codigo, 2);
    assert.match(r.error, /carpeta_autopublicacion/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--revisar no crea ni cambia nada en la carpeta de trabajo', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revisar-'));
  try {
    const trabajo = path.join(dir, 'EdicionYouTube');
    const r = await instalar(['--revisar', '--solo', '2', '--equipo', path.join(RAIZ, 'instalador', 'equipo.ejemplo.json'), '--trabajo', trabajo]);
    assert.ok([0, 3].includes(r.codigo), r.salida + r.error);
    assert.equal(fs.existsSync(trabajo), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('copiarCarpeta copia sin ocultos ni node_modules', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copiar-'));
  try {
    fs.mkdirSync(path.join(dir, 'a', 'node_modules'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'a', 'x.txt'), '1');
    fs.writeFileSync(path.join(dir, 'a', '.oculto'), '1');
    fs.writeFileSync(path.join(dir, 'a', 'node_modules', 'y'), '1');
    copiarCarpeta(path.join(dir, 'a'), path.join(dir, 'b'));
    assert.deepEqual(fs.readdirSync(path.join(dir, 'b')), ['x.txt']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('el mínimo de sistema: macOS 13+, Windows 10 22H2+ y 64 bits', () => {
  assert.equal(nombreSistema('darwin', '22.1.0').nombre, 'macOS 13');
  assert.equal(nombreSistema('darwin', '25.0.0').nombre, 'macOS 26');
  assert.equal(sistemaCumple('darwin', '21.6.0', 'arm64').cumple, false);
  assert.equal(sistemaCumple('win32', '10.0.19045', 'x64').cumple, true);
  assert.equal(sistemaCumple('win32', '10.0.19044', 'x64').cumple, false);
  assert.equal(sistemaCumple('win32', '10.0.26100', 'ia32').cumple, false);
  assert.match(nombreSistema('win32', '10.0.26100').nombre, /Windows 11/);
});

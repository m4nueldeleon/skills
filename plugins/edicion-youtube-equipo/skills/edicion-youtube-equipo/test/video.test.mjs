// Pruebas con video real hecho por ffmpeg: auditoría, hoja de cuadros, veredicto de punta a punta y receta de efectos.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ejecutar, capacidadesFfmpeg, ffmpeg, probar } from '../scripts/lib/procesos.mjs';
import { procesarEfecto } from '../instalador/lib/efectos.mjs';
import { leerSonoridad } from '../scripts/lib/medidas.mjs';
import { crearVideo } from './video-sintetico.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sinFfmpeg = !(await capacidadesFfmpeg());
const correrScript = (script, args) => ejecutar(process.execPath, [path.join(RAIZ, 'scripts', script), ...args], { entorno: { NO_COLOR: '1', EDICION_YOUTUBE_TRABAJO: dir } });

let dir;
let bueno;
let malo;

test.before(async () => {
  if (sinFfmpeg) return;
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edicion-youtube-'));
  bueno = await crearVideo(dir, { nombre: 'bueno.mp4' });
  malo = await crearVideo(dir, { nombre: 'malo.mp4', lufs: -20, mbps: 3, negro: [3, 5], silencio: [4, 5.5] });
  fs.copyFileSync(path.join(RAIZ, 'instalador', 'equipo.ejemplo.json'), path.join(dir, 'equipo.json'));
});

test.after(() => dir && fs.rmSync(dir, { recursive: true, force: true }));

test('la auditoría pasa la exportación buena', { skip: sinFfmpeg && 'falta ffmpeg' }, async () => {
  const r = await correrScript('auditar-export.mjs', [bueno, '--referencia', bueno]);
  assert.equal(r.codigo, 0, r.salida + r.error);
  const informe = JSON.parse(fs.readFileSync(`${bueno}.auditoria.json`, 'utf8'));
  assert.equal(informe.resultado.pasa, true);
  assert.ok(Math.abs(informe.medidas.sonoridad.integrado + 14) <= 0.5);
  assert.match(informe.archivo.sha256, /^[0-9a-f]{64}$/);
});

test('la auditoría encuentra cada falla en su segundo', { skip: sinFfmpeg && 'falta ffmpeg' }, async () => {
  const r = await correrScript('auditar-export.mjs', [malo, '--referencia', bueno, '--salida', path.join(dir, 'malo.json')]);
  assert.equal(r.codigo, 1);
  const { resultado } = JSON.parse(fs.readFileSync(path.join(dir, 'malo.json'), 'utf8'));
  const fallas = resultado.hallazgos.filter((h) => h.nivel === 'FALLA');
  assert.deepEqual(fallas.map((h) => h.clave).sort(), ['bitrate', 'negro', 'silencio', 'sonoridad']);
  const negro = fallas.find((h) => h.clave === 'negro');
  assert.ok(Math.abs(negro.inicio - 3) < 0.1 && Math.abs(negro.fin - 5) < 0.1);
  const silencio = fallas.find((h) => h.clave === 'silencio');
  assert.ok(Math.abs(silencio.inicio - 4) < 0.1 && Math.abs(silencio.fin - 5.5) < 0.1);
});

test('la auditoría responde 2 con un archivo que no es video', { skip: sinFfmpeg && 'falta ffmpeg' }, async () => {
  const falso = path.join(dir, 'no-es-video.mp4');
  fs.writeFileSync(falso, 'hola');
  assert.equal((await correrScript('auditar-export.mjs', [falso])).codigo, 2);
  assert.equal((await correrScript('auditar-export.mjs', [])).codigo, 2);
});

test('la hoja de cuadros arma un mosaico de 6 columnas y su index.html', { skip: sinFfmpeg && 'falta ffmpeg' }, async () => {
  const r = await correrScript('hoja-cuadros.mjs', [bueno, '--salida', path.join(dir, 'cuadros')]);
  assert.equal(r.codigo, 0, r.error);
  const hoja = path.join(dir, 'cuadros', 'cuadros-00m00s.jpg');
  assert.equal((await probar(hoja)).video.ancho, 1920);
  assert.ok(fs.existsSync(path.join(dir, 'cuadros', 'index.html')));
});

test('veredicto: se niega con pendientes, pasa con todo marcado, y el candado cuida archivo y destino', { skip: sinFfmpeg && 'falta ffmpeg' }, async () => {
  const equipo = ['--equipo', path.join(dir, 'equipo.json')];
  assert.equal((await correrScript('veredicto.mjs', ['checklist', bueno])).codigo, 0);
  assert.equal((await correrScript('veredicto.mjs', ['emitir', bueno])).codigo, 1);
  const checklist = `${bueno}.checklist.md`;
  fs.writeFileSync(checklist, fs.readFileSync(checklist, 'utf8').replaceAll('- [ ]', '- [x]'));
  assert.equal((await correrScript('veredicto.mjs', ['emitir', bueno])).codigo, 0);
  assert.equal((await correrScript('veredicto.mjs', ['comprobar', bueno, '--destino', 'youtube', ...equipo])).codigo, 6, 'sin visto bueno no se entrega');
  assert.equal((await correrScript('veredicto.mjs', ['aprobar', bueno, '--por', 'Editor 1', '--cita', 'ok', ...equipo])).codigo, 1, 'un editor no aprueba');
  assert.equal((await correrScript('veredicto.mjs', ['aprobar', bueno, '--por', 'Dirección de marca', '--cita', 'Aprobado', ...equipo])).codigo, 0);
  const autopublica = path.join(dir, 'NOMBRE DE LA CARPETA QUE PUBLICA SOLA');
  assert.equal((await correrScript('veredicto.mjs', ['comprobar', bueno, '--destino', autopublica, ...equipo])).codigo, 6);
  assert.equal((await correrScript('veredicto.mjs', ['comprobar', bueno, '--destino', path.join(dir, 'entregas'), ...equipo])).codigo, 0);
  assert.equal((await correrScript('veredicto.mjs', ['comprobar', bueno, '--destino', 'youtube', ...equipo])).codigo, 0);
  assert.equal((await correrScript('veredicto.mjs', ['comprobar', bueno, ...equipo])).codigo, 6, 'sin --destino no hay candado');
  fs.mkdirSync(autopublica, { recursive: true });
  const atajo = path.join(dir, 'atajo-inocente');
  fs.symlinkSync(autopublica, atajo, 'junction');
  assert.equal((await correrScript('veredicto.mjs', ['comprobar', bueno, '--destino', atajo, ...equipo])).codigo, 6, 'un enlace a la carpeta que publica sola también cuenta');
  fs.appendFileSync(bueno, 'x');
  assert.equal((await correrScript('veredicto.mjs', ['comprobar', bueno, '--destino', 'youtube', ...equipo])).codigo, 6, 'un archivo cambiado ya no es el aprobado');
});

test('veredicto: una auditoría con fallas no deja pasar y --marcar-no-pasa renombra', { skip: sinFfmpeg && 'falta ffmpeg' }, async () => {
  await correrScript('auditar-export.mjs', [malo]);
  await correrScript('veredicto.mjs', ['checklist', malo]);
  const checklist = `${malo}.checklist.md`;
  fs.writeFileSync(checklist, fs.readFileSync(checklist, 'utf8').replaceAll('- [ ]', '- [x]'));
  const r = await correrScript('veredicto.mjs', ['emitir', malo, '--marcar-no-pasa']);
  assert.equal(r.codigo, 1);
  assert.match(r.salida, /Auditoría: /);
  assert.ok(fs.existsSync(path.join(dir, 'NO-PASA-malo.mp4')));
});

test('la receta de efectos recorta, funde y deja el pico en su lugar', { skip: sinFfmpeg && 'falta ffmpeg' }, async () => {
  const fuente = path.join(dir, 'fuente.wav');
  await ffmpeg(['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=3:sample_rate=44100', '-af', 'volume=-12dB', fuente]);
  const salida = path.join(dir, 'sfx', 'pop', 'pop-prueba.wav');
  const efecto = { archivo: 'pop/pop-prueba.wav', inicio_s: 0.5, duracion_s: 0.3, fundido_salida_ms: 20, pico_dbtp: -1 };
  await procesarEfecto(fuente, salida, efecto);
  const datos = await probar(salida);
  assert.ok(Math.abs(datos.duracion - 0.3) < 0.002);
  assert.equal(datos.audio.hz, 48000);
  assert.equal(datos.audio.canales, 2);
  const medida = await ffmpeg(['-v', 'info', '-i', salida, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']);
  assert.ok(Math.abs(leerSonoridad(medida.error).picoVerdadero + 1) <= 0.3);
});

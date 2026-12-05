import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluar, leerCongelados, leerNegros, leerSilencios, leerSonoridad, mmss } from '../scripts/lib/medidas.mjs';

const RESUMEN = `[Parsed_ebur128_0 @ 0x1] t: 1.2 M: -20 S: -20
[Parsed_ebur128_0 @ 0x1] Summary:

  Integrated loudness:
    I:         -14.2 LUFS
    Threshold: -24.3 LUFS

  Loudness range:
    LRA:         4.1 LU
    Threshold: -34.3 LUFS

  True peak:
    Peak:       -1.7 dBFS`;

const probeBueno = (extra = {}) => ({
  duracion: 600, bytes: 1, bitrateTotal: 14.5e6,
  video: { codec: 'h264', ancho: 1920, alto: 1080, fps: 30, bitrate: 14e6 },
  audio: { codec: 'aac', hz: 48000, canales: 2, bitrate: 320000 },
  ...extra,
});
const medidasBuenas = { sonoridad: { integrado: -14.1, rango: 4, picoVerdadero: -1.8 }, negros: [], congelados: [], silencios: [] };

test('mmss da minutos y segundos con centésimas', () => {
  assert.equal(mmss(75.4), '1:15.40');
  assert.equal(mmss(0), '0:00.00');
  assert.equal(mmss(NaN), '?');
});

test('leerSonoridad toma el bloque Summary de ebur128', () => {
  assert.deepEqual(leerSonoridad(RESUMEN), { integrado: -14.2, rango: 4.1, picoVerdadero: -1.7 });
  assert.deepEqual(leerSonoridad('sin resumen'), { integrado: null, rango: null, picoVerdadero: null });
  assert.equal(leerSonoridad('Summary:\n I: -inf LUFS\n Peak: -inf dBFS').picoVerdadero, -Infinity);
});

test('leerNegros, leerCongelados y leerSilencios arman intervalos y cierran el último con la duración', () => {
  assert.deepEqual(leerNegros('[blackdetect @ 0x] black_start:3 black_end:5.03 black_duration:2.03'), [{ inicio: 3, fin: 5.03 }]);
  const congelado = 'lavfi.freezedetect.freeze_start: 10\nlavfi.freezedetect.freeze_duration: 3\nlavfi.freezedetect.freeze_end: 13\nlavfi.freezedetect.freeze_start: 50';
  assert.deepEqual(leerCongelados(congelado, 60), [{ inicio: 10, fin: 13 }, { inicio: 50, fin: 60, hastaElFinal: true }]);
  const silencio = '[silencedetect @ 0x] silence_start: -0.01\n[silencedetect @ 0x] silence_end: 1.2 | silence_duration: 1.21';
  assert.deepEqual(leerSilencios(silencio, 10), [{ inicio: 0, fin: 1.2 }]);
});

test('una exportación con el estándar pasa', () => {
  const r = evaluar({ probe: probeBueno(), medidas: medidasBuenas, referencia: probeBueno() });
  assert.equal(r.pasa, true);
  assert.equal(r.fallas, 0);
});

test('sonoridad, pico y bitrate fuera del estándar son FALLA', () => {
  const r = evaluar({
    probe: probeBueno({ video: { codec: 'h264', ancho: 1920, alto: 1080, fps: 30, bitrate: 5e6 } }),
    medidas: { ...medidasBuenas, sonoridad: { integrado: -16, rango: 4, picoVerdadero: -0.5 } },
  });
  const fallas = r.hallazgos.filter((h) => h.nivel === 'FALLA').map((h) => h.clave).sort();
  assert.deepEqual(fallas, ['bitrate', 'pico', 'sonoridad']);
});

test('un negro largo a mitad es FALLA y un fundido corto es AVISO; el silencio del final no cuenta', () => {
  const medidas = { ...medidasBuenas, negros: [{ inicio: 100, fin: 102 }, { inicio: 200, fin: 200.3 }], silencios: [{ inicio: 599.5, fin: 600 }, { inicio: 300, fin: 301.5 }] };
  const r = evaluar({ probe: probeBueno(), medidas });
  const por = (clave) => r.hallazgos.filter((h) => h.clave === clave).map((h) => h.nivel);
  assert.deepEqual(por('negro'), ['FALLA', 'AVISO']);
  assert.deepEqual(por('silencio'), ['FALLA']);
});

test('la duración se compara contra la referencia con tolerancia', () => {
  const ref = probeBueno();
  const nivel = (duracion, tolerancia) => evaluar({ probe: probeBueno({ duracion }), medidas: medidasBuenas, referencia: ref, toleranciaDuracion: tolerancia }).hallazgos.find((h) => h.clave === 'duracion').nivel;
  assert.equal(nivel(600.02), 'OK');
  assert.equal(nivel(600.3), 'AVISO');
  assert.equal(nivel(605), 'FALLA');
  assert.equal(nivel(605, 10), 'AVISO');
});

test('vertical espera 1080×1920 y el bitrate se escala por píxeles', () => {
  const vertical = probeBueno({ video: { codec: 'h264', ancho: 1080, alto: 1920, fps: 30, bitrate: 13e6 } });
  assert.equal(evaluar({ probe: vertical, medidas: medidasBuenas, formato: 'vertical' }).pasa, true);
  assert.equal(evaluar({ probe: vertical, medidas: medidasBuenas, formato: 'horizontal' }).pasa, false);
  const cuatroK = probeBueno({ video: { codec: 'h264', ancho: 3840, alto: 2160, fps: 30, bitrate: 14e6 } });
  const bitrate = evaluar({ probe: cuatroK, medidas: medidasBuenas }).hallazgos.find((h) => h.clave === 'bitrate');
  assert.equal(bitrate.nivel, 'FALLA');
});

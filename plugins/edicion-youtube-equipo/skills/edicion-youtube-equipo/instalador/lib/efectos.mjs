// Rehacer un efecto de sonido de la receta: recorte, fundido de salida y pico verdadero fijo, en dos pasadas.
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg, probar } from '../../scripts/lib/procesos.mjs';
import { leerSonoridad } from '../../scripts/lib/medidas.mjs';

export const TOLERANCIA_DURACION_S = 0.002;

export function urlDeEfecto(receta, efecto) {
  const plantilla = efecto.formato_fuente === 'mp3' ? receta.url_mp3 : receta.url_wav;
  return plantilla.replaceAll('{id}', encodeURIComponent(efecto.mixkit_id));
}

function cadena(efecto, ganancia = null) {
  const fundido = Math.min(efecto.fundido_salida_ms / 1000, efecto.duracion_s / 2);
  const partes = [
    'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    `afade=t=out:st=${(efecto.duracion_s - fundido).toFixed(4)}:d=${fundido.toFixed(4)}`,
  ];
  partes.push(ganancia === null ? 'ebur128=peak=true:framelog=quiet' : `volume=${ganancia.toFixed(2)}dB`);
  return partes.join(',');
}

/** De la fuente bajada de Mixkit al WAV de la plantilla. Devuelve { duracion, ganancia }. */
export async function procesarEfecto(fuente, salida, efecto) {
  const recorte = ['-ss', String(efecto.inicio_s), '-t', String(efecto.duracion_s), '-protocol_whitelist', 'file', '-i', fuente];
  const medida = await ffmpeg(['-v', 'info', ...recorte, '-af', cadena(efecto), '-f', 'null', '-']);
  const pico = leerSonoridad(medida.error).picoVerdadero;
  if (medida.codigo !== 0 || !Number.isFinite(pico)) throw new Error(`No pude medir ${path.basename(fuente)}.`);
  const ganancia = efecto.pico_dbtp - pico;
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  const temporal = `${salida}.${process.pid}.tmp.wav`;
  const r = await ffmpeg(['-v', 'error', '-y', ...recorte, '-af', cadena(efecto, ganancia), '-c:a', 'pcm_s24le', '-ar', '48000', '-ac', '2', temporal]);
  if (r.codigo !== 0) throw new Error(`ffmpeg no pudo recortar ${path.basename(fuente)}: ${r.error.slice(-300)}`);
  const { duracion } = await probar(temporal);
  if (Math.abs(duracion - efecto.duracion_s) > TOLERANCIA_DURACION_S) {
    fs.rmSync(temporal, { force: true });
    throw new Error(`${efecto.archivo} salió de ${duracion.toFixed(4)} s y la receta dice ${efecto.duracion_s} s.`);
  }
  fs.renameSync(temporal, salida);
  return { duracion, ganancia };
}

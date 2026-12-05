// Videos de prueba hechos con ffmpeg: uno que cumple el estándar y otro con fallas conocidas en segundos conocidos.
import path from 'node:path';
import { ffmpeg } from '../scripts/lib/procesos.mjs';
import { leerSonoridad } from '../scripts/lib/medidas.mjs';

async function correrFfmpeg(args) {
  const r = await ffmpeg(['-v', 'error', '-y', ...args]);
  if (r.codigo !== 0) throw new Error(`ffmpeg falló: ${r.error.slice(-600)}`);
  return r;
}

async function sonoridad(archivo) {
  const r = await ffmpeg(['-v', 'info', '-i', archivo, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']);
  return leerSonoridad(r.error).integrado;
}

/** Tono de 1 kHz en estéreo, llevado a la sonoridad pedida (dos pasadas). `silencio` = [inicio, fin] en segundos. */
async function audio(dir, { duracion, lufs, silencio }) {
  const crudo = path.join(dir, 'tono-crudo.wav');
  const hueco = silencio ? `*not(between(t,${silencio[0]},${silencio[1]}))` : '';
  await correrFfmpeg(['-f', 'lavfi', '-i', `aevalsrc='0.2*sin(2*PI*1000*t)${hueco}|0.2*sin(2*PI*1000*t)${hueco}':s=48000:d=${duracion}`, crudo]);
  const medido = await sonoridad(crudo);
  const final = path.join(dir, 'tono.wav');
  await correrFfmpeg(['-i', crudo, '-af', `volume=${(lufs - medido).toFixed(2)}dB`, final]);
  return final;
}

/** Imagen en movimiento a 1920×1080 (o el tamaño pedido); `negro` = [inicio, fin] tapa ese tramo con negro. */
function filtroImagen({ duracion, ancho, alto, negro }) {
  const base = `testsrc2=size=${ancho}x${alto}:rate=30:duration=${duracion},noise=alls=12:allf=t`;
  return negro ? `${base},drawbox=x=0:y=0:w=iw:h=ih:color=black:t=fill:enable='between(t,${negro[0]},${negro[1]})'` : base;
}

/**
 * Crea un MP4 de prueba y devuelve su ruta.
 * opciones: { nombre, duracion=8, ancho=1920, alto=1080, lufs=-14, mbps=14, negro, silencio }
 */
export async function crearVideo(dir, opciones = {}) {
  const o = { nombre: 'prueba.mp4', duracion: 8, ancho: 1920, alto: 1080, lufs: -14, mbps: 14, ...opciones };
  const sonido = await audio(dir, o);
  const salida = path.join(dir, o.nombre);
  const tasa = `${o.mbps}M`;
  await correrFfmpeg([
    '-f', 'lavfi', '-i', filtroImagen(o), '-i', sonido,
    '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p',
    '-b:v', tasa, '-minrate', tasa, '-maxrate', tasa, '-bufsize', `${o.mbps / 2}M`, '-x264-params', 'nal-hrd=cbr',
    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', salida,
  ]);
  return salida;
}

#!/usr/bin/env node
// Auditoría técnica de una exportación: sonoridad, pico verdadero, bitrate, tamaño, cuadros negros, imagen quieta,
// huecos de audio y duración contra la referencia. Escribe <video>.auditoria.json, que lee veredicto.mjs.
import path from 'node:path';
import { cargarEquipo, esCarpetaAutopublicacion } from './lib/equipo.mjs';
import { capacidadesFfmpeg, FILTROS_AUDITORIA, ffmpeg, probar, versionFfprobe } from './lib/procesos.mjs';
import { escribirJson, esArchivo, hermano, sha256Archivo } from './lib/archivos.mjs';
import { ErrorDeUso, correr, errorConCodigo, imprimir, leerArgs, numero } from './lib/consola.mjs';
import {
  FILTRO_CONGELADO, FILTRO_NEGROS, FILTRO_SILENCIO, FILTRO_SONORIDAD, UMBRALES, bitrateVideoMbps, evaluar,
  leerCongelados, leerNegros, leerSilencios, leerSonoridad, mmss,
} from './lib/medidas.mjs';

export const VERSION = 1;

const AYUDA = `Uso: node scripts/auditar-export.mjs VIDEO [opciones]

Mide la exportación contra el estándar del equipo y dice PASA o NO PASA.

Opciones:
  --referencia RUTA            Video de referencia (el máster que llegó con el editable): compara duración y cuadros
  --formato horizontal|vertical  horizontal = 1920×1080 (por omisión); vertical = 1080×1920 (reels)
  --tolerancia-duracion S      Diferencia de duración que se acepta con AVISO (por omisión ${UMBRALES.toleranciaDuracionS} s)
  --salida RUTA                Dónde escribir el JSON (por omisión, VIDEO.auditoria.json)
  --equipo RUTA                equipo.json (si no, lo busca en la carpeta de trabajo)
  --json                       Imprime el JSON completo en vez del resumen

Códigos de salida: 0 pasa · 1 no pasa · 2 uso o archivo inválido · 4 falta ffmpeg/ffprobe o un filtro`;

async function revisarHerramientas() {
  const [capacidades, ffprobe] = await Promise.all([capacidadesFfmpeg(), versionFfprobe()]);
  if (!capacidades || !ffprobe) throw errorConCodigo('Falta ffmpeg o ffprobe. Corre el instalador del kit (GUIA.md §1).', 4);
  const faltan = FILTROS_AUDITORIA.filter((f) => !capacidades.filtros.has(f));
  if (faltan.length) throw errorConCodigo(`Este ffmpeg no trae los filtros ${faltan.join(', ')}. Instala una versión completa.`, 4);
  return capacidades.version;
}

/** Una sola pasada de ffmpeg: la imagen por blackdetect y freezedetect; el sonido por ebur128 y silencedetect. */
export async function medir(video, probe) {
  const args = ['-v', 'info', '-protocol_whitelist', 'file', '-i', video, '-map', '0:v:0', '-vf', `${FILTRO_NEGROS},${FILTRO_CONGELADO}`];
  if (probe.audio) args.push('-map', '0:a:0', '-af', `${FILTRO_SONORIDAD},${FILTRO_SILENCIO}`);
  args.push('-f', 'null', '-');
  const r = await ffmpeg(args);
  if (r.codigo !== 0) throw new Error(`ffmpeg no pudo leer el video completo:\n${r.error.trim().slice(-800)}`);
  const vacio = { integrado: null, rango: null, picoVerdadero: null };
  return {
    sonoridad: probe.audio ? leerSonoridad(r.error) : vacio,
    negros: leerNegros(r.error),
    congelados: leerCongelados(r.error, probe.duracion),
    silencios: probe.audio ? leerSilencios(r.error, probe.duracion) : [],
  };
}

async function leerVideo(ruta, nombre) {
  if (!ruta || !esArchivo(ruta)) throw new ErrorDeUso(`No encuentro ${nombre}: ${ruta ?? '(falta la ruta)'}.`);
  try {
    const probe = await probar(ruta);
    if (!probe.video || !Number.isFinite(probe.duracion) || probe.duracion <= 0) throw new Error('no trae imagen o no tiene duración');
    return probe;
  } catch (error) {
    throw new ErrorDeUso(`${path.basename(ruta)} no es un video válido: ${error.message}`);
  }
}

function destinoDelJson(video, pedido, equipo) {
  if (pedido) return path.resolve(pedido);
  if (equipo && esCarpetaAutopublicacion(video, equipo)) return path.resolve(`${path.basename(video)}.auditoria.json`);
  return hermano(video, '.auditoria.json');
}

function imprimirResumen(informe) {
  const { archivo, resultado, medidas } = informe;
  console.log(`\nAuditoría · ${archivo.nombre}  (sha256 ${archivo.sha256.slice(0, 12)}…, ${mmss(informe.duracion)})\n`);
  for (const h of resultado.hallazgos) imprimir(h.nivel, h.mensaje);
  const so = medidas.sonoridad;
  console.log(`\n  Rango de sonoridad: ${so.rango ?? '?'} LU · bitrate de video ${medidas.bitrateMbps?.toFixed(1) ?? '?'} Mbps`);
  const veredicto = resultado.pasa ? `PASA (${resultado.avisos} aviso(s) para revisar a ojo)` : `NO PASA: ${resultado.fallas} falla(s)`;
  console.log(`\n${resultado.pasa ? '✓' : '✗'} ${veredicto}`);
  console.log(`  Informe: ${informe.salida}\n`);
}

async function main() {
  const { opciones, posicionales } = leerArgs(process.argv.slice(2), {
    valores: ['--referencia', '--formato', '--tolerancia-duracion', '--salida', '--equipo'],
    banderas: ['--json'],
  });
  if (opciones.ayuda) return console.log(AYUDA);
  if (posicionales.length !== 1) throw new ErrorDeUso('Indica un solo video.');
  const formato = opciones.formato ?? 'horizontal';
  if (!['horizontal', 'vertical'].includes(formato)) throw new ErrorDeUso('--formato es horizontal o vertical.');
  const tolerancia = opciones['tolerancia-duracion'] === undefined ? UMBRALES.toleranciaDuracionS : numero(opciones['tolerancia-duracion'], '--tolerancia-duracion', { min: 0, max: 3600 });
  const version = await revisarHerramientas();
  const video = path.resolve(posicionales[0]);
  const probe = await leerVideo(video, 'el video');
  const referencia = opciones.referencia ? await leerVideo(path.resolve(opciones.referencia), 'la referencia') : null;
  const equipo = cargarEquipo({ ruta: opciones.equipo });
  console.log(`Midiendo ${path.basename(video)} (${mmss(probe.duracion)})… esto lee el video completo una vez.`);
  const [medidas, sha256] = await Promise.all([medir(video, probe), sha256Archivo(video)]);
  const resultado = evaluar({ probe, medidas, referencia, formato, toleranciaDuracion: tolerancia });
  if (equipo?.datos && esCarpetaAutopublicacion(video, equipo.datos)) {
    resultado.hallazgos.unshift({ nivel: 'FALLA', clave: 'autopublicacion', mensaje: 'El archivo está dentro de la carpeta que publica sola: sácalo de ahí de inmediato y avisa a la coordinación.' });
    resultado.fallas += 1;
    resultado.pasa = false;
  } else if (!equipo?.datos) {
    resultado.hallazgos.push({ nivel: 'AVISO', clave: 'equipo', mensaje: 'Sin equipo.json no pude revisar que el archivo esté fuera de la carpeta que publica sola.' });
    resultado.avisos += 1;
  }
  const salida = destinoDelJson(video, opciones.salida, equipo?.datos);
  if (equipo?.datos && esCarpetaAutopublicacion(salida, equipo.datos)) throw new ErrorDeUso('--salida no puede ir dentro de la carpeta que publica sola.');
  const informe = {
    herramienta: 'auditar-export', version: VERSION, ffmpeg: version, fecha: new Date().toISOString(),
    archivo: { nombre: path.basename(video), ruta: video, bytes: probe.bytes, sha256 },
    duracion: probe.duracion, formato, tecnico: probe,
    referencia: referencia ? { ruta: path.resolve(opciones.referencia), duracion: referencia.duracion, fps: referencia.video?.fps ?? null } : null,
    medidas: { ...medidas, bitrateMbps: bitrateVideoMbps(probe) },
    resultado, salida,
  };
  escribirJson(salida, informe);
  if (opciones.json) console.log(JSON.stringify(informe, null, 2));
  else imprimirResumen(informe);
  return resultado.pasa ? 0 : 1;
}

await correr(main, AYUDA);

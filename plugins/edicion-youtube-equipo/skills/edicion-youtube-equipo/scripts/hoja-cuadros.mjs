#!/usr/bin/env node
// Hoja de cuadros: un cuadro cada N segundos, en mosaicos de 60 cuadros (un minuto con N = 1), más un index.html.
// Sirve para revisar a ojo (o con Claude) texto chico, cosas sobre la cara, cajas vacías y elementos fuera de lugar.
import fs from 'node:fs';
import path from 'node:path';
import { capacidadesFfmpeg, ffmpeg, probar } from './lib/procesos.mjs';
import { esArchivo } from './lib/archivos.mjs';
import { cargarEquipo, esCarpetaAutopublicacion } from './lib/equipo.mjs';
import { ErrorDeUso, correr, errorConCodigo, leerArgs, numero } from './lib/consola.mjs';
import { mmss } from './lib/medidas.mjs';

const POR_HOJA = 60;
const AYUDA = `Uso: node scripts/hoja-cuadros.mjs VIDEO [opciones]

Saca un cuadro cada N segundos y los acomoda en hojas de ${POR_HOJA} (de izquierda a derecha y de arriba abajo).

Opciones:
  --cada S       Segundos entre cuadros (por omisión 1; para reels, 0.5)
  --desde S      Desde qué segundo (por omisión 0)
  --hasta S      Hasta qué segundo (por omisión, el final)
  --salida DIR   Carpeta de salida (por omisión, VIDEO.cuadros/ junto al video; reemplaza las hojas que ya haya)
  --equipo RUTA  equipo.json (para el candado de la carpeta que publica sola)

Cada hoja se llama cuadros-MMmSSs.jpg por el segundo en que empieza. Códigos: 0 listo · 2 uso · 4 falta ffmpeg`;

// El nombre del archivo va dentro del HTML: se escapa para que un nombre raro no se vuelva código.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const etiquetaTiempo = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}m${String(Math.floor(s % 60)).padStart(2, '0')}s`;

function rejilla(probe) {
  const vertical = probe.video.alto > probe.video.ancho;
  return vertical ? { columnas: 10, filas: 6, ancho: 180 } : { columnas: 6, filas: 10, ancho: 320 };
}

function filtro({ cada, desde, malla, conHora }) {
  const partes = [`fps=${1 / cada}`, `scale=${malla.ancho}:-2`];
  if (conHora) partes.push(`drawtext=text=%{pts\\:hms\\:${desde}}:x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6`);
  partes.push(`tile=${malla.columnas}x${malla.filas}`);
  return partes.join(',');
}

async function extraer(video, dir, { cada, desde, duracion, malla, conHora }) {
  const args = ['-v', 'error', '-ss', String(desde), '-protocol_whitelist', 'file', '-i', video, '-t', String(duracion), '-an', '-vf', filtro({ cada, desde, malla, conHora }), '-q:v', '4', path.join(dir, 'hoja-%03d.jpg')];
  const r = await ffmpeg(args);
  return r.codigo === 0 ? null : r.error.trim().slice(-600);
}

function renombrar(dir, { cada, desde, hasta }) {
  const hojas = fs.readdirSync(dir).filter((n) => /^hoja-\d{3}\.jpg$/.test(n)).sort();
  return hojas.map((nombre, i) => {
    const inicio = desde + i * POR_HOJA * cada;
    const nuevo = `cuadros-${etiquetaTiempo(inicio)}.jpg`;
    fs.renameSync(path.join(dir, nombre), path.join(dir, nuevo));
    return { archivo: nuevo, inicio, fin: Math.min(inicio + POR_HOJA * cada - cada, hasta) };
  });
}

function indiceHtml(video, hojas, { cada, malla, conHora }) {
  const etiquetas = (h) => Array.from({ length: POR_HOJA }, (_, k) => {
    const izquierda = ((k % malla.columnas) * 100) / malla.columnas;
    const arriba = (Math.floor(k / malla.columnas) * 100) / malla.filas;
    return `<span style="left:${izquierda}%;top:${arriba}%">${mmss(h.inicio + k * cada).replace(/\.\d+$/, '')}</span>`;
  }).join('');
  const bloques = hojas.map((h) => `<section><h2>${mmss(h.inicio)} → ${mmss(h.fin)}</h2><div class="hoja"><img src="${esc(h.archivo)}" alt="cuadros desde ${mmss(h.inicio)}">${conHora ? '' : etiquetas(h)}</div></section>`).join('\n');
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Hoja de cuadros · ${esc(path.basename(video))}</title>
<style>body{background:#111;color:#eee;font:15px system-ui,sans-serif;margin:24px}h1{font-size:20px}h2{font-size:16px;margin:28px 0 8px}
.hoja{position:relative;display:inline-block;max-width:100%}.hoja img{display:block;max-width:100%}
.hoja span{position:absolute;margin:4px;padding:1px 4px;background:rgba(0,0,0,.65);font-size:12px;border-radius:2px}</style></head>
<body><h1>${esc(path.basename(video))} · un cuadro cada ${cada} s</h1>
<p>Revisa: texto de menos de 52 px o borroso, algo encima de la cara, cajas vacías, elementos fuera de la zona segura y la persona fuera de cuadro más de 20 s.</p>
${bloques}
</body></html>
`;
}

async function main() {
  const { opciones, posicionales } = leerArgs(process.argv.slice(2), { valores: ['--cada', '--desde', '--hasta', '--salida', '--equipo'] });
  if (opciones.ayuda) return console.log(AYUDA);
  if (posicionales.length !== 1) throw new ErrorDeUso('Indica un solo video.');
  const video = path.resolve(posicionales[0]);
  if (!esArchivo(video)) throw new ErrorDeUso(`No encuentro ${video}.`);
  const capacidades = await capacidadesFfmpeg();
  if (!capacidades) throw errorConCodigo('Falta ffmpeg. Corre el instalador del kit (GUIA.md §1).', 4);
  const probe = await probar(video).catch((e) => { throw new ErrorDeUso(e.message); });
  if (!probe.video) throw new ErrorDeUso(`${path.basename(video)} no trae imagen.`);
  const cada = opciones.cada === undefined ? 1 : numero(opciones.cada, '--cada', { min: 0.1, max: 600 });
  const desde = opciones.desde === undefined ? 0 : numero(opciones.desde, '--desde', { min: 0, max: probe.duracion });
  const hasta = opciones.hasta === undefined ? probe.duracion : numero(opciones.hasta, '--hasta', { min: desde + cada, max: probe.duracion + 1 });
  const dir = path.resolve(opciones.salida ?? `${video}.cuadros`);
  const equipo = cargarEquipo({ ruta: opciones.equipo });
  if (equipo?.datos && (esCarpetaAutopublicacion(video, equipo.datos) || esCarpetaAutopublicacion(dir, equipo.datos))) {
    throw errorConCodigo('El video o la salida están dentro de la carpeta que publica sola: sácalos de ahí y avisa a la coordinación.', 1);
  }
  fs.mkdirSync(dir, { recursive: true });
  for (const viejo of fs.readdirSync(dir).filter((n) => /^(cuadros-.*|hoja-\d{3})\.jpg$/.test(n))) fs.rmSync(path.join(dir, viejo));
  const malla = rejilla(probe);
  const base = { cada, desde, duracion: hasta - desde, malla };
  let conHora = capacidades.filtros.has('drawtext');
  let error = await extraer(video, dir, { ...base, conHora });
  if (error && conHora) {
    conHora = false;
    error = await extraer(video, dir, { ...base, conHora });
  }
  if (error) throw new Error(`ffmpeg no pudo sacar los cuadros: ${error}`);
  const hojas = renombrar(dir, { cada, desde, hasta });
  fs.writeFileSync(path.join(dir, 'index.html'), indiceHtml(video, hojas, { cada, malla, conHora }));
  console.log(`✓ ${hojas.length} hoja(s) en ${dir}`);
  console.log(`  Cada hoja: ${malla.columnas} columnas × ${malla.filas} filas, un cuadro cada ${cada} s, de izquierda a derecha y de arriba abajo.`);
  for (const h of hojas) console.log(`  ${h.archivo}  ${mmss(h.inicio)} → ${mmss(h.fin)}`);
  console.log(`  Ábrela en el navegador: ${path.join(dir, 'index.html')}`);
  return 0;
}

await correr(main, AYUDA);

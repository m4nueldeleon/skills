#!/usr/bin/env node
// Instalador del kit de edición (Mac, Windows y Linux). instalar.sh e instalar.ps1 solo dejan Node listo y llaman a
// este archivo. Se puede correr las veces que se quiera; --revisar solo informa. Nada pide ni guarda contraseñas o
// llaves: Drive y GitHub usan la sesión de cada persona.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carpetaTrabajo } from '../scripts/lib/archivos.mjs';
import { ErrorDeUso, correr, imprimir, leerArgs } from '../scripts/lib/consola.mjs';
import { cargarEquipo } from '../scripts/lib/equipo.mjs';
import { ejecutar } from '../scripts/lib/procesos.mjs';
import { pasoRevision } from './pasos/revision.mjs';
import { pasoHerramientas } from './pasos/herramientas.mjs';
import { pasoCarpeta } from './pasos/carpeta.mjs';
import { pasoKitPrivado } from './pasos/kit-privado.mjs';
import { pasoFuentes } from './pasos/fuentes.mjs';
import { pasoSonidos } from './pasos/sonidos.mjs';
import { pasoMateriales } from './pasos/materiales.mjs';
import { pasoAdobe } from './pasos/adobe.mjs';
import { pasoClaude } from './pasos/claude.mjs';
import { pasoVerificacion } from './pasos/verificacion.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PASOS = [
  ['Revisión de la computadora', pasoRevision],
  ['Herramientas (git, ffmpeg, GitHub CLI)', pasoHerramientas],
  ['Carpeta de trabajo', pasoCarpeta],
  ['Plantillas (repositorio privado)', pasoKitPrivado],
  ['Fuentes', pasoFuentes],
  ['Efectos de sonido', pasoSonidos],
  ['Materiales de la carpeta compartida', pasoMateriales],
  ['Adobe (MOGRT y preajustes)', pasoAdobe],
  ['La skill en Claude Code', pasoClaude],
  ['Verificación', pasoVerificacion],
];

const AYUDA = `Uso: node instalador/instalar.mjs [opciones]   (o instalar.sh en Mac, instalar.ps1 en Windows)

  --equipo RUTA       equipo.json que te mandó la coordinación (se copia a tu carpeta de trabajo)
  --trabajo CARPETA   Carpeta de trabajo (por omisión ~/EdicionYouTube)
  --drive-ruta RUTA   Dónde está la carpeta compartida en esta computadora (si no, la de equipo.json)
  --zip ARCHIVO       Materiales bajados como ZIP en vez de Google Drive para escritorio
  --con-remotion      También prepara la plantilla para re-renderizar elementos (npm ci; pesa más)
  --rapido            Revisa los materiales solo por tamaño, sin calcular el SHA-256 de cada uno
  --confiar-repo      No pregunta antes de bajar el repositorio privado de equipo.json (para correrlo sin ventana)
  --solo N            Corre solo el paso N (0–${PASOS.length - 1})
  --revisar           Solo dice qué falta; no instala, no baja y no cambia nada

Códigos de salida: 0 listo · 3 con pendientes · 1 falla · 2 uso o equipo.json mal · 4 la computadora no cumple`;

function crearContexto(opciones) {
  const revisar = Boolean(opciones.revisar);
  const trabajo = carpetaTrabajo(opciones.trabajo);
  const dirRegistro = revisar ? fs.mkdtempSync(path.join(os.tmpdir(), 'kit-edicion-revisar-')) : path.join(trabajo, 'registros');
  fs.mkdirSync(dirRegistro, { recursive: true });
  const registro = path.join(dirRegistro, `instalar-${new Date().toISOString().replace(/[:.]/g, '-')}.log`);
  const reporte = [];
  const anotar = (nivel) => (texto, arreglo = null) => {
    reporte.push({ paso: ctx.pasoActual, nivel, texto, arreglo });
    imprimir(nivel === 'NO-CUMPLE' ? 'FALLA' : nivel, arreglo ? `${texto} → ${arreglo}` : texto);
    fs.appendFileSync(registro, `${nivel} ${texto}${arreglo ? ` → ${arreglo}` : ''}\n`);
  };
  const ctx = {
    revisar, opciones, raiz: RAIZ, trabajo, casa: os.homedir(), plataforma: process.platform, registro, reporte, extra: {},
    equipo: null, equipoRuta: null, pasoActual: null,
    ok: anotar('OK'), aviso: anotar('AVISO'), pendiente: anotar('PENDIENTE'), falla: anotar('FALLA'), noCumple: anotar('NO-CUMPLE'),
    async correrPrograma(programa, args, extra = {}) {
      fs.appendFileSync(registro, `$ ${programa} ${args.join(' ')}\n`);
      const r = await ejecutar(programa, args, extra).catch((e) => ({ codigo: e.codigo ?? 127, salida: '', error: e.message }));
      fs.appendFileSync(registro, `${r.salida ?? ''}${r.error ?? ''}\n[código ${r.codigo}]\n`);
      return r;
    },
  };
  return ctx;
}

function cargarEquipoOAbortar(ctx) {
  let equipo;
  try {
    equipo = cargarEquipo({ ruta: ctx.opciones.equipo, trabajo: ctx.opciones.trabajo });
  } catch (error) {
    throw new ErrorDeUso(error.message);
  }
  if (!equipo) return ctx.aviso('Sin equipo.json: se instala lo general y quedan pendientes las plantillas, los materiales y el candado', 'pídelo a la coordinación y corre otra vez con --equipo');
  if (equipo.errores.length) throw new ErrorDeUso(`equipo.json (${equipo.ruta}) tiene errores:\n- ${equipo.errores.join('\n- ')}\nPide a la coordinación el correcto.`);
  for (const a of equipo.avisos) ctx.aviso(`equipo.json: ${a}`);
  ctx.equipo = equipo.datos;
  ctx.equipoRuta = equipo.ruta;
}

function codigoDeSalida(reporte) {
  const hay = (nivel) => reporte.some((x) => x.nivel === nivel);
  return hay('NO-CUMPLE') ? 4 : hay('FALLA') ? 1 : hay('PENDIENTE') ? 3 : 0;
}

async function main() {
  const { opciones, posicionales } = leerArgs(process.argv.slice(2), {
    valores: ['--equipo', '--trabajo', '--drive-ruta', '--zip', '--solo'],
    banderas: ['--revisar', '--con-remotion', '--rapido', '--confiar-repo'],
  });
  if (opciones.ayuda) return console.log(AYUDA), 0;
  if (posicionales.length) throw new ErrorDeUso(`Sobra: ${posicionales.join(' ')}`);
  const solo = opciones.solo === undefined ? null : Number(opciones.solo);
  if (solo !== null && !(Number.isInteger(solo) && solo >= 0 && solo < PASOS.length)) throw new ErrorDeUso(`--solo va de 0 a ${PASOS.length - 1}.`);
  const ctx = crearContexto(opciones);
  console.log(`\nKit de edición de YouTube · ${ctx.revisar ? 'solo revisión (no cambia nada)' : 'instalación'} · ${ctx.trabajo}`);
  cargarEquipoOAbortar(ctx);
  for (const [i, [titulo, paso]] of PASOS.entries()) {
    if (solo !== null && i !== solo) continue;
    ctx.pasoActual = i;
    console.log(`\nPaso ${i} de ${PASOS.length - 1} · ${titulo}`);
    try {
      await paso(ctx);
    } catch (error) {
      ctx.falla(`El paso ${i} se detuvo: ${error.message}`, 'revisa el registro y corre el instalador otra vez');
    }
    if (i === 0 && ctx.reporte.some((x) => x.nivel === 'NO-CUMPLE')) break;
  }
  const codigo = codigoDeSalida(ctx.reporte);
  const resumen = { 0: '✓ Listo.', 3: '… Listo con pendientes: arriba dice cómo resolverlos.', 1: '✗ Algo falló: arriba dice cómo arreglarlo.', 4: '✗ Esta computadora no cumple el mínimo.' };
  console.log(`\n${resumen[codigo]}\nRegistro: ${ctx.registro}\n`);
  return codigo;
}

await correr(main, AYUDA);

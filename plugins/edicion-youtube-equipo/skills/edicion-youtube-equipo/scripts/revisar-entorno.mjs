#!/usr/bin/env node
// Semáforo del entorno de edición: qué está listo, qué falta y cómo arreglarlo. No instala ni cambia nada.
import { revisarEntorno } from './lib/entorno.mjs';
import { correr, imprimir, leerArgs } from './lib/consola.mjs';

const AYUDA = `Uso: node scripts/revisar-entorno.mjs [--trabajo CARPETA] [--equipo RUTA] [--json]

Revisa Node, ffmpeg (libx264, ebur128 y los filtros de la auditoría), equipo.json, la carpeta de trabajo, las
fuentes, los efectos de sonido, el kit privado, la carpeta compartida, git, GitHub CLI, Claude Code y Adobe.

Códigos de salida: 0 verde · 3 con pendientes · 1 falla · 2 equipo.json mal`;

async function main() {
  const { opciones } = leerArgs(process.argv.slice(2), { valores: ['--trabajo', '--equipo'], banderas: ['--json'] });
  if (opciones.ayuda) return console.log(AYUDA);
  const informe = await revisarEntorno({ trabajo: opciones.trabajo, equipo: opciones.equipo });
  if (opciones.json) {
    console.log(JSON.stringify({ ...informe, equipo: informe.equipo ? { ruta: informe.equipo.ruta } : null }, null, 2));
    return informe.codigo;
  }
  console.log(`\nEntorno de edición · ${informe.trabajo}\n`);
  for (const x of informe.resultados) imprimir(x.nivel, x.arreglo ? `${x.texto} → ${x.arreglo}` : x.texto);
  const resumen = { 0: '✓ Verde: todo listo.', 3: '… Amarillo: listo con pendientes (arriba dice cómo resolverlos).', 1: '✗ Rojo: hay algo que bloquea (arriba dice cómo arreglarlo).', 2: '✗ equipo.json tiene errores: pide a la coordinación el correcto.' };
  console.log(`\n${resumen[informe.codigo]}\n`);
  return informe.codigo;
}

await correr(main, AYUDA);

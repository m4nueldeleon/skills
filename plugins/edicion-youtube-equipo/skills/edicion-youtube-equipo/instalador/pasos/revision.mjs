// Paso 0 · ¿La computadora cumple? Sistema, 64 bits, espacio, memoria e internet.
import fs from 'node:fs';
import os from 'node:os';
import { sistemaCumple } from '../../scripts/lib/plataforma.mjs';

const GB = 1024 ** 3;
export const ESPACIO_MINIMO_GB = 30;

function espacioLibreGb(ruta) {
  try {
    const s = fs.statfsSync(ruta);
    return (s.bavail * s.bsize) / GB;
  } catch {
    return null;
  }
}

async function hayInternet() {
  try {
    const r = await fetch('https://github.com', { method: 'HEAD', signal: AbortSignal.timeout(10000) });
    return r.status < 500;
  } catch {
    return false;
  }
}

export async function pasoRevision(ctx) {
  const sistema = sistemaCumple();
  if (sistema.cumple) ctx.ok(`${sistema.nombre} · ${process.arch}`);
  else ctx.noCumple(`${sistema.nombre} · ${process.arch}: ${sistema.motivo}`, 'se necesita macOS 13 o más nuevo, o Windows 10 22H2 / 11 de 64 bits');
  const libre = espacioLibreGb(ctx.casa);
  if (libre === null) ctx.aviso('No pude medir el espacio libre');
  else if (libre < ESPACIO_MINIMO_GB) ctx.noCumple(`${libre.toFixed(0)} GB libres: un proyecto editable pesa 20–25 GB`, `libera espacio hasta tener ${ESPACIO_MINIMO_GB} GB o más`);
  else ctx.ok(`${libre.toFixed(0)} GB libres`);
  const memoria = os.totalmem() / GB;
  if (memoria < 8) ctx.aviso(`${memoria.toFixed(0)} GB de memoria: Premiere va a ir lento; trabaja con los medios ligeros`);
  else ctx.ok(`${memoria.toFixed(0)} GB de memoria`);
  if (await hayInternet()) ctx.ok('Con internet');
  else if (ctx.revisar) ctx.aviso('Sin internet (para instalar sí hace falta)');
  else ctx.falla('Sin internet', 'conéctate y corre el instalador otra vez');
}

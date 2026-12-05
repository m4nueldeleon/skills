// Descargas con candado: solo https, solo de los sitios de las recetas, con tamaño máximo y SHA-256 obligatorio.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { esArchivo, sha256Archivo } from '../../scripts/lib/archivos.mjs';

export const SITIOS_PERMITIDOS = new Set(['raw.githubusercontent.com', 'assets.mixkit.co']);
const MAXIMO = 60 * 1024 * 1024;

/** Comprueba que la URL sea https y de un sitio permitido. Lanza si no. */
export function urlPermitida(url) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || !SITIOS_PERMITIDOS.has(u.hostname)) throw new Error(`Descarga no permitida: ${u.origin}`);
  return u;
}

/**
 * Baja `url` a `destino` y verifica su SHA-256. Si `destino` ya existe con esa huella, no baja nada.
 * Devuelve 'ya-estaba' o 'bajado'. Si la huella no coincide, no deja el archivo y lanza.
 */
export async function bajar(url, destino, { sha256, maximo = MAXIMO, tiempoMs = 120000 } = {}) {
  if (!/^[0-9a-f]{64}$/.test(sha256 ?? '')) throw new Error(`Falta el SHA-256 esperado para ${path.basename(destino)}.`);
  urlPermitida(url);
  if (esArchivo(destino) && (await sha256Archivo(destino)) === sha256) return 'ya-estaba';
  const respuesta = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(tiempoMs) });
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status} al bajar ${path.basename(destino)}.`);
  urlPermitida(respuesta.url); // tras una redirección, sigue siendo https y del mismo sitio
  const largo = Number(respuesta.headers.get('content-length'));
  if (largo > maximo) throw new Error(`${path.basename(destino)} pesa más de lo esperado (${largo} bytes).`);
  const datos = Buffer.from(await respuesta.arrayBuffer());
  if (datos.length > maximo) throw new Error(`${path.basename(destino)} pesa más de lo esperado.`);
  const huella = createHash('sha256').update(datos).digest('hex');
  if (huella !== sha256) throw new Error(`${path.basename(destino)}: el SHA-256 no coincide (se esperaba ${sha256.slice(0, 12)}…, llegó ${huella.slice(0, 12)}…). No se instaló.`);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const temporal = `${destino}.${process.pid}.bajando`;
  fs.writeFileSync(temporal, datos);
  fs.renameSync(temporal, destino);
  return 'bajado';
}

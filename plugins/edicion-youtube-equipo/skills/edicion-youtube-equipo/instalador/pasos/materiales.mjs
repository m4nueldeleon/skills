// Paso 6 · Materiales privados (fotos aprobadas, biblioteca, referencias): por Google Drive para escritorio o por un
// ZIP ya bajado, verificados contra MANIFIESTO.json. El ID de la carpeta solo vive en equipo.json.
import fs from 'node:fs';
import path from 'node:path';
import { esArchivo, existe, expandirRuta, leerJson } from '../../scripts/lib/archivos.mjs';
import { esCarpetaAutopublicacion } from '../../scripts/lib/equipo.mjs';
import { verificarManifiesto } from '../lib/manifiesto.mjs';

async function desdeZip(ctx) {
  const zip = expandirRuta(ctx.opciones.zip);
  if (!esArchivo(zip)) return ctx.falla(`No encuentro el ZIP ${zip}`), null;
  const destino = path.join(ctx.trabajo, 'materiales', 'drive');
  if (ctx.revisar) return ctx.ok(`ZIP encontrado: ${zip} (se descomprime al instalar)`), null;
  fs.mkdirSync(destino, { recursive: true });
  // «tar» viene con macOS y con Windows 10 1803+, y abre ZIP en los dos.
  const tar = ctx.plataforma === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
  const r = await ctx.correrPrograma(tar, ['-xf', zip, '-C', destino], { tiempoMs: 60 * 60 * 1000 });
  if (r.codigo !== 0) return ctx.falla('No se pudo descomprimir el ZIP', `revisa el registro (${ctx.registro})`), null;
  ctx.ok(`Materiales descomprimidos en ${destino}`);
  return destino;
}

function sinCarpeta(ctx, ruta) {
  const id = ctx.equipo?.drive?.carpeta_id;
  const enlace = id && !/^ID-DE/.test(id) ? ` (https://drive.google.com/drive/folders/${id})` : '';
  ctx.pendiente(ruta ? `No encuentro la carpeta compartida en ${ruta}` : 'No sé dónde está la carpeta compartida',
    `abre Google Drive para escritorio con la cuenta del equipo, agrega la carpeta${enlace} y corre con --drive-ruta "<la carpeta>"; o baja el ZIP y usa --zip`);
}

async function verificar(ctx, carpeta) {
  const rutaManifiesto = path.join(carpeta, 'MANIFIESTO.json');
  if (!esArchivo(rutaManifiesto)) return ctx.aviso(`La carpeta ${carpeta} no trae MANIFIESTO.json: no pude verificar los materiales`);
  const rapido = Boolean(ctx.opciones.rapido);
  console.log(`    Verificando materiales${rapido ? ' (solo tamaños)' : ' (SHA-256; puede tardar con Drive en streaming)'}…`);
  const v = await verificarManifiesto(carpeta, leerJson(rutaManifiesto), { rapido });
  if (v.invalidas.length) ctx.falla(`MANIFIESTO.json trae rutas que salen de la carpeta: ${v.invalidas.slice(0, 3).join(', ')}`);
  if (v.faltan.length) ctx.pendiente(`Faltan ${v.faltan.length} archivo(s) del manifiesto (por ejemplo ${v.faltan[0]})`, 'en Drive para escritorio, marca la carpeta como «Disponible sin conexión» y espera a que baje');
  if (v.distintos.length) ctx.falla(`${v.distintos.length} archivo(s) no coinciden con el manifiesto (por ejemplo ${v.distintos[0]})`, 'vuelve a bajarlos o avisa a la coordinación');
  if (!v.faltan.length && !v.distintos.length && !v.invalidas.length) ctx.ok(`${v.revisados} materiales verificados contra MANIFIESTO.json`);
}

export async function pasoMateriales(ctx) {
  let carpeta = ctx.opciones['drive-ruta'] ? expandirRuta(ctx.opciones['drive-ruta']) : ctx.equipo?.drive?.ruta_local ? expandirRuta(ctx.equipo.drive.ruta_local) : null;
  if (ctx.opciones.zip) carpeta = (await desdeZip(ctx)) ?? (ctx.revisar ? null : carpeta);
  if (carpeta && ctx.equipo && esCarpetaAutopublicacion(carpeta, ctx.equipo)) {
    return ctx.falla('La carpeta de materiales apunta a la carpeta que publica sola', 'usa otra carpeta: nada del kit va ahí');
  }
  if (!carpeta || !existe(carpeta)) return ctx.opciones.zip && ctx.revisar ? undefined : sinCarpeta(ctx, carpeta);
  ctx.extra.carpetaMateriales = carpeta;
  ctx.ok(`Carpeta compartida: ${carpeta}`);
  return verificar(ctx, carpeta);
}

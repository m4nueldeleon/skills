// Archivos: huellas sha256, JSON con límite de tamaño, escritura atómica y las carpetas del equipo.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LIMITE_JSON = 20 * 1024 * 1024;

/** sha256 de un archivo de cualquier tamaño, leyéndolo por partes. */
export function sha256Archivo(ruta) {
  return new Promise((resolver, rechazar) => {
    const hash = createHash('sha256');
    fs.createReadStream(ruta, { highWaterMark: 8 * 1024 * 1024 })
      .on('data', (trozo) => hash.update(trozo))
      .on('error', rechazar)
      .on('end', () => resolver(hash.digest('hex')));
  });
}

export function existe(ruta) {
  try {
    fs.accessSync(ruta);
    return true;
  } catch {
    return false;
  }
}

export function esArchivo(ruta) {
  try {
    return fs.statSync(ruta).isFile();
  } catch {
    return false;
  }
}

/** Lee un JSON (máximo 20 MB) y explica el error con el nombre del archivo. */
export function leerJson(ruta) {
  const tam = fs.statSync(ruta).size;
  if (tam > LIMITE_JSON) throw new Error(`${path.basename(ruta)} pesa ${(tam / 1e6).toFixed(1)} MB: no parece el JSON correcto.`);
  const texto = fs.readFileSync(ruta, 'utf8').replace(/^﻿/, '');
  try {
    return JSON.parse(texto);
  } catch (error) {
    throw new Error(`${path.basename(ruta)} no es un JSON válido: ${error.message}`);
  }
}

/** Escribe un JSON sin dejarlo a medias: primero a un temporal al lado y luego lo cambia de nombre. */
export function escribirJson(ruta, datos) {
  const temporal = `${ruta}.${process.pid}.tmp`;
  fs.writeFileSync(temporal, `${JSON.stringify(datos, null, 2)}\n`);
  fs.renameSync(temporal, ruta);
}

/** Escribe texto solo si el archivo no existe (salvo forzar). Devuelve true si escribió. */
export function escribirSiNoExiste(ruta, texto, forzar = false) {
  if (!forzar && existe(ruta)) return false;
  fs.writeFileSync(ruta, texto);
  return true;
}

/** «~/x» y «%USERPROFILE%\x» → ruta completa. */
export function expandirRuta(ruta, casa = os.homedir()) {
  if (!ruta) return ruta;
  let r = String(ruta).trim();
  if (r === '~' || r.startsWith('~/') || r.startsWith('~\\')) r = path.join(casa, r.slice(2));
  r = r.replace(/%([A-Za-z_]+)%/g, (_, nombre) => (nombre.toUpperCase() === 'USERPROFILE' ? casa : process.env[nombre] ?? `%${nombre}%`));
  return path.resolve(r);
}

/** La carpeta de trabajo del equipo: --trabajo, EDICION_YOUTUBE_TRABAJO o ~/EdicionYouTube. */
export function carpetaTrabajo(pedida, casa = os.homedir()) {
  return expandirRuta(pedida || process.env.EDICION_YOUTUBE_TRABAJO || path.join(casa, 'EdicionYouTube'), casa);
}

export const SUBCARPETAS = ['proyectos', 'exportaciones', 'materiales', 'materiales/sfx', 'materiales/fuentes', 'materiales/adobe', 'herramientas', 'registros'];

/** ¿La ruta está dentro de una carpeta que se sincroniza con iCloud o OneDrive? */
export function enNubeSincronizada(ruta, casa = os.homedir()) {
  const r = path.resolve(ruta);
  if (/[\\/]OneDrive[^\\/]*([\\/]|$)/i.test(r)) return 'OneDrive';
  if (r.includes(`${path.sep}Library${path.sep}Mobile Documents`)) return 'iCloud Drive';
  if (process.platform === 'darwin') {
    const icloudEscritorio = existe(path.join(casa, 'Library', 'Mobile Documents', 'com~apple~CloudDocs', 'Desktop'));
    const dentro = ['Desktop', 'Documents'].some((c) => r === path.join(casa, c) || r.startsWith(path.join(casa, c) + path.sep));
    if (icloudEscritorio && dentro) return 'iCloud (Escritorio y Documentos)';
  }
  return null;
}

/** Una ruta relativa que no sale de su carpeta: sin «..», sin raíz ni unidad. */
export function rutaSegura(ruta) {
  if (typeof ruta !== 'string' || !ruta || path.isAbsolute(ruta) || /^[A-Za-z]:/.test(ruta) || ruta.startsWith('\\\\')) return false;
  return !ruta.split(/[\\/]+/).includes('..');
}

/** La ruta con los enlaces simbólicos, alias y junctions resueltos (lo que exista de ella). */
export function rutaReal(ruta) {
  let actual = path.resolve(ruta);
  const resto = [];
  for (;;) {
    try {
      return path.join(fs.realpathSync.native(actual), ...resto);
    } catch {
      const padre = path.dirname(actual);
      if (padre === actual) return path.resolve(ruta);
      resto.unshift(path.basename(actual));
      actual = padre;
    }
  }
}

/** Ruta del archivo hermano: «video.mp4» + «.auditoria.json» → «video.mp4.auditoria.json». */
export const hermano = (video, sufijo) => `${video}${sufijo}`;

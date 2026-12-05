// Paso 4 · Fuentes libres de google/fonts en un commit fijo, verificadas con SHA-256 e instaladas por usuario (sin
// permisos de administrador). Premiere y After Effects las necesitan para los MOGRT y los textos nativos.
import fs from 'node:fs';
import path from 'node:path';
import { leerJson } from '../../scripts/lib/archivos.mjs';
import { directoriosFuentes, fuenteInstalada } from '../../scripts/lib/plataforma.mjs';
import { bajar } from '../lib/descargas.mjs';

export const urlFuente = (receta, ruta) => receta.url.replace('{commit}', receta.commit).replace('{ruta}', ruta.split('/').map(encodeURIComponent).join('/'));

async function registrarEnWindows(ctx, familia, archivo) {
  // Fuentes por usuario en Windows 10 1809+: el archivo en %LOCALAPPDATA%\Microsoft\Windows\Fonts y su valor en HKCU.
  const r = await ctx.correrPrograma('reg', ['add', 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts', '/v', `${familia} (TrueType)`, '/t', 'REG_SZ', '/d', archivo, '/f']);
  if (r.codigo !== 0) ctx.aviso(`No pude registrar ${familia} en Windows`, 'instálala con doble clic desde materiales/fuentes');
}

async function instalarUna(ctx, receta, a, destinoDir) {
  const nombre = path.basename(a.ruta);
  const carpeta = path.join(ctx.trabajo, 'materiales', 'fuentes', path.basename(path.dirname(a.ruta)));
  const local = path.join(carpeta, nombre);
  await bajar(urlFuente(receta, a.ruta), local, { sha256: a.sha256 });
  if (a.archivo_licencia) await bajar(urlFuente(receta, a.archivo_licencia.ruta), path.join(carpeta, path.basename(a.archivo_licencia.ruta)), { sha256: a.archivo_licencia.sha256 });
  fs.mkdirSync(destinoDir, { recursive: true });
  const instalado = path.join(destinoDir, nombre);
  fs.copyFileSync(local, instalado);
  if (ctx.plataforma === 'win32') await registrarEnWindows(ctx, a.familia, instalado);
}

export async function pasoFuentes(ctx) {
  const receta = leerJson(path.join(ctx.raiz, 'instalador', 'fuentes.json'));
  const directorios = directoriosFuentes(ctx.plataforma);
  const faltan = receta.archivos.filter((a) => !fuenteInstalada(path.basename(a.ruta), directorios));
  if (!faltan.length) return ctx.ok(`${receta.archivos.length} fuentes ya estaban instaladas`);
  if (ctx.revisar) return ctx.pendiente(`Faltan ${faltan.length} de ${receta.archivos.length} fuentes: ${faltan.map((a) => a.familia).join(', ')}`, 'el instalador las pone');
  let bien = 0;
  for (const a of faltan) {
    try {
      await instalarUna(ctx, receta, a, directorios[0]);
      bien++;
    } catch (error) {
      ctx.falla(`${a.familia}: ${error.message}`);
    }
  }
  if (bien) ctx.ok(`${bien} fuente(s) instaladas en ${directorios[0]} (con su licencia en materiales/fuentes)`);
  if (bien && ctx.plataforma !== 'linux') ctx.aviso('Si Premiere o After Effects estaban abiertos, ciérralos y ábrelos para que vean las fuentes nuevas');
}

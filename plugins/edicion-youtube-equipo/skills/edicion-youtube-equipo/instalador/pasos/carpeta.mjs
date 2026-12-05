// Paso 2 · La carpeta de trabajo, equipo.json adentro y una copia de las herramientas (scripts y guías).
import fs from 'node:fs';
import path from 'node:path';
import { SUBCARPETAS, enNubeSincronizada, existe } from '../../scripts/lib/archivos.mjs';
import { esCarpetaAutopublicacion } from '../../scripts/lib/equipo.mjs';

const QUE_SE_COPIA = ['SKILL.md', 'GUIA.md', 'LICENSE', 'package.json', 'scripts', 'references', 'instalador'];

/** Copia recursiva sin dependencias (fs.cpSync todavía es experimental en Node 20). */
export function copiarCarpeta(origen, destino) {
  const datos = fs.statSync(origen);
  if (datos.isDirectory()) {
    fs.mkdirSync(destino, { recursive: true });
    for (const nombre of fs.readdirSync(origen)) {
      if (nombre.startsWith('.') || nombre === 'node_modules') continue;
      copiarCarpeta(path.join(origen, nombre), path.join(destino, nombre));
    }
  } else if (datos.isFile()) {
    fs.copyFileSync(origen, destino);
  }
}

function copiarEquipo(ctx) {
  if (!ctx.equipoRuta) return;
  const destino = path.join(ctx.trabajo, 'equipo.json');
  if (path.resolve(ctx.equipoRuta) === path.resolve(destino)) return ctx.ok('equipo.json ya está en la carpeta de trabajo');
  fs.copyFileSync(ctx.equipoRuta, destino);
  if (ctx.plataforma !== 'win32') fs.chmodSync(destino, 0o600);
  ctx.equipoRuta = destino;
  return ctx.ok('equipo.json copiado a la carpeta de trabajo (solo tú lo puedes leer)');
}

function copiarHerramientas(ctx) {
  const destino = path.join(ctx.trabajo, 'herramientas');
  if (path.resolve(ctx.raiz) === path.resolve(destino)) return ctx.ok('Las herramientas ya corren desde la carpeta de trabajo');
  for (const pieza of QUE_SE_COPIA) {
    const origen = path.join(ctx.raiz, pieza);
    if (!existe(origen)) continue;
    fs.rmSync(path.join(destino, pieza), { recursive: true, force: true });
    copiarCarpeta(origen, path.join(destino, pieza));
  }
  return ctx.ok(`Herramientas en ${destino} (auditoría, hoja de cuadros, veredicto y guías)`);
}

export async function pasoCarpeta(ctx) {
  if (ctx.equipo && esCarpetaAutopublicacion(ctx.trabajo, ctx.equipo)) {
    return ctx.falla('La carpeta de trabajo está dentro de la carpeta que publica sola', 'usa --trabajo con otra carpeta: nada del kit va ahí');
  }
  const nube = enNubeSincronizada(ctx.trabajo);
  if (nube) ctx.aviso(`${ctx.trabajo} está dentro de ${nube}`, 'mejor una carpeta fuera de la nube: corre con --trabajo');
  const faltan = [ctx.trabajo, ...SUBCARPETAS.map((s) => path.join(ctx.trabajo, s))].filter((d) => !existe(d));
  if (ctx.revisar) {
    if (faltan.length) ctx.pendiente(`Falta crear ${faltan.length} carpeta(s) en ${ctx.trabajo}`);
    else ctx.ok(`Carpeta de trabajo ${ctx.trabajo}`);
    return;
  }
  for (const d of faltan) fs.mkdirSync(d, { recursive: true });
  ctx.ok(`Carpeta de trabajo ${ctx.trabajo}`);
  copiarEquipo(ctx);
  copiarHerramientas(ctx);
}

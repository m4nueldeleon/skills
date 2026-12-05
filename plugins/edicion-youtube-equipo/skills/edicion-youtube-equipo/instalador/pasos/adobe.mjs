// Paso 7 · Adobe: los MOGRT de la marca a la carpeta de Gráficos esenciales; preajustes y LUT a materiales/adobe.
// Detecta Premiere Pro y After Effects (solo informa: no instala ni cambia Adobe).
import fs from 'node:fs';
import path from 'node:path';
import { existe, sha256Archivo } from '../../scripts/lib/archivos.mjs';
import { appsAdobe, carpetaMogrt } from '../../scripts/lib/plataforma.mjs';

function buscar(dir, extensiones, profundidad = 3) {
  if (profundidad < 0 || !existe(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const ruta = path.join(dir, e.name);
    if (e.isDirectory()) return buscar(ruta, extensiones, profundidad - 1);
    return extensiones.includes(path.extname(e.name).toLowerCase()) ? [ruta] : [];
  });
}

async function copiarSiCambio(origen, destino) {
  if (existe(destino) && (await sha256Archivo(destino)) === (await sha256Archivo(origen))) return false;
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(origen, destino);
  return true;
}

export async function pasoAdobe(ctx) {
  const apps = appsAdobe(ctx.plataforma);
  if (apps.length) ctx.ok(apps.join(' · '));
  else ctx.aviso('No encontré Premiere Pro ni After Effects en la carpeta de siempre');
  const kitAdobe = path.join(ctx.trabajo, 'kit-privado', ctx.equipo?.kit?.carpeta_adobe ?? 'equipo/adobe');
  if (!existe(kitAdobe)) return ctx.pendiente('Todavía no hay MOGRT ni preajustes de la marca (llegan con las plantillas del paso 3)');
  const mogrt = buscar(kitAdobe, ['.mogrt']);
  const otros = buscar(kitAdobe, ['.prfpset', '.cube', '.epr', '.prproj']);
  if (ctx.revisar) return ctx.ok(`${mogrt.length} MOGRT y ${otros.length} preajustes disponibles para instalar`);
  const destinoMogrt = carpetaMogrt(ctx.plataforma);
  let nuevos = 0;
  if (destinoMogrt) for (const m of mogrt) nuevos += (await copiarSiCambio(m, path.join(destinoMogrt, path.basename(m)))) ? 1 : 0;
  for (const o of otros) await copiarSiCambio(o, path.join(ctx.trabajo, 'materiales', 'adobe', path.relative(kitAdobe, o)));
  ctx.ok(`${mogrt.length} MOGRT en Gráficos esenciales (${nuevos} nuevos) y ${otros.length} preajustes en materiales/adobe`);
  if (otros.some((o) => o.endsWith('.prfpset'))) ctx.aviso('Los preajustes .prfpset se importan una vez a mano', 'Premiere → panel Efectos → menú ☰ → Importar preajustes → materiales/adobe');
}

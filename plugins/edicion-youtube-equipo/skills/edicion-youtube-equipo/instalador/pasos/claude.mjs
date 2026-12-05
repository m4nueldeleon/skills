// Paso 8 · La skill en Claude Code, desde el catálogo público. Si la terminal no lo permite, deja los dos comandos.
import os from 'node:os';
import path from 'node:path';
import { esArchivo } from '../../scripts/lib/archivos.mjs';
import { buscarPrograma } from '../../scripts/lib/procesos.mjs';

export const CATALOGO = 'm4nueldeleon/skills';
export const PLUGIN = 'edicion-youtube-equipo@manuel-de-leon';
const MANUAL = `en Claude Code escribe «/plugin marketplace add ${CATALOGO}» y luego «/plugin install ${PLUGIN}»`;

function claudeBin() {
  const c = buscarPrograma('claude') || [path.join(os.homedir(), '.local', 'bin', 'claude'), path.join(os.homedir(), '.local', 'bin', 'claude.exe'), path.join(os.homedir(), '.claude', 'local', 'claude')].find(esArchivo);
  // Un claude.cmd (instalado con npm en Windows) no se puede lanzar sin shell: se deja el comando manual.
  return c && !/\.(cmd|bat)$/i.test(c) ? c : null;
}

export async function pasoClaude(ctx) {
  const claude = claudeBin();
  if (!claude) return ctx.aviso('No encontré Claude Code (recomendado para que te guíe y corra las auditorías)', `instálalo desde claude.com/claude-code y ${MANUAL}`);
  if (ctx.revisar) return ctx.ok(`Claude Code encontrado; al instalar se agrega la skill (${PLUGIN})`);
  const catalogo = await ctx.correrPrograma(claude, ['plugin', 'marketplace', 'add', CATALOGO], { tiempoMs: 5 * 60 * 1000 });
  const yaEstaba = /already|ya existe|exists/i.test(`${catalogo.salida}${catalogo.error}`);
  if (catalogo.codigo !== 0 && !yaEstaba) return ctx.pendiente('No pude agregar el catálogo de skills desde la terminal', MANUAL);
  const r = await ctx.correrPrograma(claude, ['plugin', 'install', PLUGIN], { tiempoMs: 5 * 60 * 1000 });
  if (r.codigo !== 0 && !/already|ya está/i.test(`${r.salida}${r.error}`)) return ctx.pendiente('No pude instalar la skill desde la terminal', MANUAL);
  return ctx.ok(`Skill instalada en Claude Code (${PLUGIN}); en una sesión abierta, escribe /reload-plugins`);
}

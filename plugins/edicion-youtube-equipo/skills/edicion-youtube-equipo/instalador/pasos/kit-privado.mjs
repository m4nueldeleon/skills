// Paso 3 · El repositorio privado de plantillas (estilos, MOGRT, preajustes, plantilla de Remotion), con la sesión
// de GitHub de cada persona. Nunca se pide ni se guarda un token.
import fs from 'node:fs';
import path from 'node:path';
import { buscarPrograma } from '../../scripts/lib/procesos.mjs';
import { existe } from '../../scripts/lib/archivos.mjs';

async function confirmarRepo(ctx, repo) {
  // El repositorio sale de equipo.json, que llega por mensaje: se confirma antes de bajar y usar su contenido.
  if (ctx.opciones['confiar-repo']) return true;
  if (!process.stdin.isTTY) return false;
  const { createInterface } = await import('node:readline/promises');
  const pregunta = createInterface({ input: process.stdin, output: process.stdout });
  const respuesta = await pregunta.question(`    Se va a bajar el repositorio privado «${repo}». ¿Es el que te indicó la coordinación? (s/N) `);
  pregunta.close();
  return /^s(i|í)?$/i.test(respuesta.trim());
}

const INVITACION = 'acepta la invitación al repositorio (llega a tu correo de GitHub) y corre el instalador otra vez';

async function sesionGithub(ctx) {
  if ((await ctx.correrPrograma('gh', ['auth', 'status'], { tiempoMs: 30000 })).codigo === 0) return true;
  if (ctx.revisar || !process.stdin.isTTY) return false;
  console.log('    Se abre el navegador para que entres a GitHub con TU cuenta (copia el código que aparece aquí).');
  const r = await ctx.correrPrograma('gh', ['auth', 'login', '--hostname', 'github.com', '--git-protocol', 'https', '--web'], { heredar: true, tiempoMs: 15 * 60 * 1000 });
  return r.codigo === 0;
}

async function npmCi(ctx, carpeta) {
  if (!existe(path.join(carpeta, 'package-lock.json'))) return ctx.aviso(`No hay package-lock.json en ${carpeta}: no se preparó la plantilla de Remotion`);
  // npm se llama a través de node para que funcione igual en Windows (allí npm es un .cmd).
  const base = process.platform === 'win32' ? path.dirname(process.execPath) : path.join(path.dirname(process.execPath), '..', 'lib');
  const npmCli = path.join(base, 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (!existe(npmCli)) return ctx.pendiente('No encontré npm junto a Node', 'reinstala Node LTS y corre el instalador con --con-remotion');
  // --ignore-scripts: ningún script de instalación de terceros corre en tu computadora.
  const r = await ctx.correrPrograma(process.execPath, [npmCli, 'ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: carpeta, tiempoMs: 60 * 60 * 1000 });
  return r.codigo === 0 ? ctx.ok('Plantilla de Remotion lista (npm ci)') : ctx.falla('npm ci falló en la plantilla de Remotion', `revisa el registro (${ctx.registro})`);
}

export async function pasoKitPrivado(ctx) {
  const repo = ctx.equipo?.kit?.repo;
  if (!repo) return ctx.pendiente('Sin repositorio privado en equipo.json (kit.repo)', 'pide el equipo.json completo a la coordinación');
  if (!buscarPrograma('gh') || !buscarPrograma('git')) return ctx.pendiente('Faltan git o GitHub CLI para bajar las plantillas', 'termina el paso 1 y corre otra vez');
  const destino = path.join(ctx.trabajo, 'kit-privado');
  const yaEsta = existe(path.join(destino, '.git'));
  if (!(await sesionGithub(ctx))) return ctx.pendiente(yaEsta ? 'Plantillas descargadas, pero GitHub CLI sin sesión (no se pudieron actualizar)' : 'GitHub CLI sin sesión', 'corre «gh auth login», entra con tu cuenta y corre el instalador otra vez');
  if (ctx.revisar) return yaEsta ? ctx.ok('Plantillas descargadas (se actualizan al instalar)') : ctx.pendiente('Faltan las plantillas', 'el instalador las baja');
  if (!yaEsta && !(await confirmarRepo(ctx, repo))) return ctx.pendiente(`No se bajó «${repo}» porque no se confirmó`, 'corre el instalador en una ventana de Terminal o PowerShell y responde «s», o agrega --confiar-repo');
  await ctx.correrPrograma('gh', ['auth', 'setup-git'], { tiempoMs: 30000 });
  if (ctx.plataforma === 'win32') await ctx.correrPrograma('git', ['config', '--global', 'core.longpaths', 'true']);
  const r = yaEsta
    ? await ctx.correrPrograma('git', ['-C', destino, 'pull', '--ff-only'], { tiempoMs: 30 * 60 * 1000 })
    : await ctx.correrPrograma('gh', ['repo', 'clone', repo, destino, '--', '--depth', '1'], { tiempoMs: 60 * 60 * 1000 });
  if (r.codigo !== 0) {
    if (!yaEsta) fs.rmSync(destino, { recursive: true, force: true });
    const sinAcceso = /not found|could not read|permission|403|404/i.test(r.error ?? '');
    return sinAcceso ? ctx.pendiente(`No tienes acceso a ${repo} todavía`, INVITACION) : ctx.falla(`No se pudieron ${yaEsta ? 'actualizar' : 'bajar'} las plantillas`, `revisa el registro (${ctx.registro})`);
  }
  ctx.ok(`Plantillas ${yaEsta ? 'actualizadas' : 'descargadas'} en ${destino}`);
  if (ctx.opciones['con-remotion']) await npmCi(ctx, path.join(destino, ctx.equipo.kit.carpeta_plantilla ?? 'equipo/plantilla-remotion'));
}

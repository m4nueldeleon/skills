// Paso 1 · git, ffmpeg/ffprobe y GitHub CLI. Mac: Homebrew si está. Windows: winget. Linux: se dice el comando.
import os from 'node:os';
import path from 'node:path';
import { esArchivo } from '../../scripts/lib/archivos.mjs';
import { buscarPrograma, capacidadesFfmpeg, FILTROS_AUDITORIA } from '../../scripts/lib/procesos.mjs';

const WINGET = { git: 'Git.Git', gh: 'GitHub.cli', ffmpeg: 'Gyan.FFmpeg' };
const BREW = { git: 'git', gh: 'gh', ffmpeg: 'ffmpeg' };

async function faltantes() {
  const faltan = ['git', 'gh'].filter((p) => !buscarPrograma(p));
  const capacidades = await capacidadesFfmpeg();
  const ffmpegBien = capacidades && FILTROS_AUDITORIA.every((f) => capacidades.filtros.has(f)) && capacidades.codificadores.has('libx264');
  if (!ffmpegBien || !buscarPrograma('ffprobe')) faltan.push('ffmpeg');
  return faltan;
}

/** Tras winget, esta ventana todavía no ve lo recién instalado: se suman sus carpetas al PATH de este proceso. */
function refrescarPathWindows() {
  const local = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const programas = process.env.ProgramFiles || 'C:\\Program Files';
  const extra = [path.join(local, 'Microsoft', 'WinGet', 'Links'), path.join(programas, 'Git', 'cmd'), path.join(programas, 'GitHub CLI')];
  process.env.PATH = [...extra, process.env.PATH].join(path.delimiter);
}

function brew() {
  return buscarPrograma('brew') || ['/opt/homebrew/bin/brew', '/usr/local/bin/brew'].find(esArchivo) || null;
}

async function instalarMac(ctx, faltan) {
  const b = brew();
  if (!b) return ctx.pendiente(`Faltan ${faltan.join(', ')} y no hay Homebrew`, 'instala Homebrew (brew.sh) y corre el instalador otra vez, o pídele ayuda a la coordinación');
  const r = await ctx.correrPrograma(b, ['install', ...faltan.map((p) => BREW[p])], { tiempoMs: 60 * 60 * 1000 });
  if (r.codigo !== 0) return ctx.falla(`Homebrew no pudo instalar ${faltan.join(', ')}`, `revisa el registro (${ctx.registro})`);
  process.env.PATH = `${path.dirname(b)}${path.delimiter}${process.env.PATH}`;
  return ctx.ok(`Instalado con Homebrew: ${faltan.join(', ')}`);
}

async function instalarWindows(ctx, faltan) {
  if (!buscarPrograma('winget')) return ctx.pendiente(`Faltan ${faltan.join(', ')} y no hay winget`, 'abre la Microsoft Store, actualiza «App Installer» y corre el instalador otra vez');
  for (const p of faltan) {
    const r = await ctx.correrPrograma('winget', ['install', '--id', WINGET[p], '-e', '--source', 'winget', '--silent', '--accept-source-agreements', '--accept-package-agreements', '--disable-interactivity'], { tiempoMs: 30 * 60 * 1000 });
    if (r.codigo === 0) ctx.ok(`Instalado con winget: ${WINGET[p]}`);
    else ctx.falla(`winget no pudo instalar ${WINGET[p]} (código ${r.codigo})`, `revisa el registro (${ctx.registro})`);
  }
  refrescarPathWindows();
}

export async function pasoHerramientas(ctx) {
  const faltan = await faltantes();
  if (!faltan.length) return ctx.ok('git, ffmpeg, ffprobe y GitHub CLI ya estaban');
  if (ctx.revisar) return ctx.pendiente(`Faltan: ${faltan.join(', ')}`, 'el instalador los pone');
  if (ctx.plataforma === 'darwin') await instalarMac(ctx, faltan);
  else if (ctx.plataforma === 'win32') await instalarWindows(ctx, faltan);
  else return ctx.pendiente(`Faltan: ${faltan.join(', ')}`, `instálalos con tu gestor de paquetes (por ejemplo: sudo apt install ${faltan.join(' ')})`);
  const siguen = await faltantes();
  if (siguen.length) ctx.pendiente(`Siguen faltando: ${siguen.join(', ')}`, 'cierra esta ventana, abre otra y corre el instalador otra vez');
}

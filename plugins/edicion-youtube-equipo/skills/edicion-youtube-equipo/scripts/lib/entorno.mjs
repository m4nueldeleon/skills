// Revisión del entorno: qué hay, qué falta y cómo arreglarlo. La usan revisar-entorno.mjs y el instalador.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBCARPETAS, carpetaTrabajo, enNubeSincronizada, esArchivo, existe, expandirRuta, leerJson } from './archivos.mjs';
import { cargarEquipo, esCarpetaAutopublicacion } from './equipo.mjs';
import { FILTROS_AUDITORIA, buscarPrograma, capacidadesFfmpeg, ejecutar, versionFfprobe } from './procesos.mjs';
import { appsAdobe, directoriosFuentes, fuenteInstalada } from './plataforma.mjs';

export const RAIZ_SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const NODE_MINIMO = 20;

const r = (nivel, clave, texto, arreglo = null) => ({ nivel, clave, texto, arreglo });
const INSTALADOR = 'corre el instalador del kit (GUIA.md §1)';

export function revisarNode(version = process.versions.node) {
  const mayor = Number(version.split('.')[0]);
  return mayor >= NODE_MINIMO ? r('OK', 'node', `Node ${version}`) : r('FALLA', 'node', `Node ${version}: hace falta ${NODE_MINIMO} o más nuevo`, INSTALADOR);
}

export async function revisarFfmpeg() {
  const [capacidades, ffprobe] = await Promise.all([capacidadesFfmpeg(), versionFfprobe()]);
  if (!capacidades) return [r('FALLA', 'ffmpeg', 'Falta ffmpeg', INSTALADOR)];
  const salida = [];
  const faltan = [...FILTROS_AUDITORIA.filter((f) => !capacidades.filtros.has(f)), ...['libx264', 'aac'].filter((c) => !capacidades.codificadores.has(c))];
  salida.push(faltan.length
    ? r('FALLA', 'ffmpeg', `ffmpeg ${capacidades.version} sin ${faltan.join(', ')}`, 'instala una versión completa de ffmpeg (el instalador lo hace)')
    : r('OK', 'ffmpeg', `ffmpeg ${capacidades.version} con libx264, aac y los filtros de la auditoría`));
  if (!capacidades.filtros.has('drawtext')) salida.push(r('AVISO', 'drawtext', 'ffmpeg sin «drawtext»: la hoja de cuadros pone la hora en index.html, no dentro de la imagen'));
  salida.push(ffprobe ? r('OK', 'ffprobe', `ffprobe ${ffprobe}`) : r('FALLA', 'ffprobe', 'Falta ffprobe', INSTALADOR));
  return salida;
}

export function revisarEquipo(rutaPedida, trabajo) {
  let equipo;
  try {
    equipo = cargarEquipo({ ruta: rutaPedida, trabajo });
  } catch (error) {
    return { equipo: null, resultados: [r('FALLA', 'equipo', error.message, 'pide a la coordinación el equipo.json correcto')], invalido: true };
  }
  if (!equipo) return { equipo: null, resultados: [r('PENDIENTE', 'equipo', 'No encontré equipo.json', 'pídelo a la coordinación y guárdalo en tu carpeta de trabajo')], invalido: false };
  const resultados = equipo.errores.map((e) => r('FALLA', 'equipo', `equipo.json: ${e}`, 'pide a la coordinación que lo corrija'));
  resultados.push(...equipo.avisos.map((a) => r('AVISO', 'equipo', `equipo.json: ${a}`)));
  if (!equipo.errores.length) resultados.unshift(r('OK', 'equipo', `equipo.json válido (${equipo.ruta})`));
  return { equipo, resultados, invalido: equipo.errores.length > 0 };
}

export function revisarCarpeta(trabajo) {
  const salida = [];
  const faltan = SUBCARPETAS.filter((s) => !existe(path.join(trabajo, s)));
  salida.push(faltan.length ? r('PENDIENTE', 'carpeta', `Carpeta de trabajo incompleta (${trabajo}; faltan ${faltan.join(', ')})`, INSTALADOR) : r('OK', 'carpeta', `Carpeta de trabajo ${trabajo}`));
  const nube = enNubeSincronizada(trabajo);
  if (nube) salida.push(r('AVISO', 'nube', `La carpeta de trabajo está dentro de ${nube}: los proyectos pesados se llevan mal con la sincronización`, 'usa --trabajo con una carpeta fuera de la nube'));
  return salida;
}

export function revisarFuentes(raiz = RAIZ_SKILL) {
  const receta = path.join(raiz, 'instalador', 'fuentes.json');
  if (!esArchivo(receta)) return [r('AVISO', 'fuentes', 'No encontré instalador/fuentes.json')];
  const archivos = leerJson(receta).archivos;
  const faltan = archivos.filter((a) => !fuenteInstalada(path.basename(a.ruta), directoriosFuentes()));
  return [faltan.length ? r('PENDIENTE', 'fuentes', `Faltan ${faltan.length} de ${archivos.length} fuentes (${faltan.map((a) => a.familia).join(', ')})`, INSTALADOR) : r('OK', 'fuentes', `${archivos.length} fuentes instaladas`)];
}

export function revisarEfectos(trabajo, raiz = RAIZ_SKILL) {
  const receta = path.join(raiz, 'instalador', 'sfx-mixkit.json');
  if (!esArchivo(receta)) return [r('AVISO', 'efectos', 'No encontré instalador/sfx-mixkit.json')];
  const efectos = leerJson(receta).efectos;
  const conId = efectos.filter((e) => e.mixkit_id);
  const faltan = conId.filter((e) => !esArchivo(path.join(trabajo, 'materiales', 'sfx', e.archivo)));
  const salida = [faltan.length ? r('PENDIENTE', 'efectos', `Faltan ${faltan.length} de ${conId.length} efectos de sonido en materiales/sfx`, INSTALADOR) : r('OK', 'efectos', `${conId.length} efectos de sonido listos`)];
  const sinId = efectos.length - conId.length;
  if (sinId) salida.push(r('AVISO', 'efectos-sin-id', `${sinId} efectos de la receta todavía no tienen ID de Mixkit (se usan otras variantes de su función)`));
  return salida;
}

export function revisarKitYMateriales(trabajo, equipo) {
  const salida = [];
  salida.push(existe(path.join(trabajo, 'kit-privado', '.git'))
    ? r('OK', 'kit', 'Kit privado de plantillas descargado')
    : r('PENDIENTE', 'kit', 'Falta el kit privado de plantillas', 'acepta la invitación de GitHub y corre el instalador'));
  const rutaDrive = equipo?.drive?.ruta_local ? expandirRuta(equipo.drive.ruta_local) : null;
  if (!rutaDrive) salida.push(r('PENDIENTE', 'materiales', 'No sé dónde está la carpeta compartida (drive.ruta_local)', 'instala Google Drive para escritorio y corre el instalador con --drive-ruta'));
  else if (esCarpetaAutopublicacion(rutaDrive, equipo)) salida.push(r('FALLA', 'materiales', 'drive.ruta_local apunta a la carpeta que publica sola', 'corrige equipo.json: los materiales van en otra carpeta'));
  else salida.push(existe(rutaDrive) ? r('OK', 'materiales', `Carpeta compartida en ${rutaDrive}`) : r('PENDIENTE', 'materiales', `No existe ${rutaDrive}`, 'abre Google Drive para escritorio con la cuenta del equipo, o usa --drive-ruta'));
  return salida;
}

export async function revisarProgramas() {
  const salida = [];
  salida.push(buscarPrograma('git') ? r('OK', 'git', 'git') : r('PENDIENTE', 'git', 'Falta git', INSTALADOR));
  if (!buscarPrograma('gh')) salida.push(r('PENDIENTE', 'gh', 'Falta GitHub CLI (gh)', INSTALADOR));
  else {
    const estado = await ejecutar('gh', ['auth', 'status'], { tiempoMs: 30000 }).catch(() => ({ codigo: 1 }));
    salida.push(estado.codigo === 0 ? r('OK', 'gh', 'GitHub CLI con sesión') : r('PENDIENTE', 'gh', 'GitHub CLI sin sesión', 'corre «gh auth login» y entra con tu cuenta'));
  }
  const claude = buscarPrograma('claude') || [path.join(os.homedir(), '.local', 'bin', 'claude'), path.join(os.homedir(), '.claude', 'local', 'claude')].find(esArchivo);
  salida.push(claude ? r('OK', 'claude', 'Claude Code') : r('AVISO', 'claude', 'No encontré Claude Code (recomendado, no obligatorio)', 'instálalo desde claude.com/claude-code'));
  const adobe = appsAdobe();
  salida.push(adobe.length ? r('OK', 'adobe', adobe.join(' · ')) : r('AVISO', 'adobe', 'No encontré Premiere Pro ni After Effects en la carpeta de siempre'));
  return salida;
}

/** Revisión completa. Devuelve { resultados, equipo, invalido, codigo } con el código de salida acordado. */
export async function revisarEntorno({ trabajo: pedida, equipo: rutaEquipo, raiz = RAIZ_SKILL } = {}) {
  const trabajo = carpetaTrabajo(pedida);
  const deEquipo = revisarEquipo(rutaEquipo, trabajo);
  const resultados = [
    revisarNode(), ...(await revisarFfmpeg()), ...deEquipo.resultados, ...revisarCarpeta(trabajo),
    ...revisarFuentes(raiz), ...revisarEfectos(trabajo, raiz), ...revisarKitYMateriales(trabajo, deEquipo.equipo?.datos),
    ...(await revisarProgramas()),
  ];
  const hay = (nivel) => resultados.some((x) => x.nivel === nivel);
  const codigo = deEquipo.invalido ? 2 : hay('FALLA') ? 1 : hay('PENDIENTE') ? 3 : 0;
  return { trabajo, resultados, equipo: deEquipo.equipo, codigo };
}

/** Texto plano de un resultado (para MI-INSTALACION.md). */
export const comoTexto = (x) => `${x.nivel.padEnd(9)} ${x.texto}${x.arreglo ? ` → ${x.arreglo}` : ''}`;

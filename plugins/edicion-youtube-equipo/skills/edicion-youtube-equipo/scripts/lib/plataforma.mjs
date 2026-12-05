// Rutas que cambian entre Mac, Windows y Linux: fuentes por usuario, plantillas de Gráficos esenciales y Adobe.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const casa = () => os.homedir();
const appData = () => process.env.APPDATA || path.join(casa(), 'AppData', 'Roaming');
const localAppData = () => process.env.LOCALAPPDATA || path.join(casa(), 'AppData', 'Local');

/** Dónde se instalan las fuentes sin permisos de administrador (la primera) y dónde más se buscan. */
export function directoriosFuentes(plataforma = process.platform) {
  if (plataforma === 'darwin') return [path.join(casa(), 'Library', 'Fonts'), '/Library/Fonts'];
  if (plataforma === 'win32') return [path.join(localAppData(), 'Microsoft', 'Windows', 'Fonts'), path.join(process.env.WINDIR || 'C:\\Windows', 'Fonts')];
  return [path.join(casa(), '.local', 'share', 'fonts'), path.join(casa(), '.fonts'), '/usr/share/fonts', '/usr/local/share/fonts'];
}

/** ¿Está instalada una fuente con ese nombre de archivo en alguno de los directorios? */
export function fuenteInstalada(nombreArchivo, directorios = directoriosFuentes()) {
  return directorios.some((dir) => {
    try {
      return fs.statSync(path.join(dir, nombreArchivo)).isFile();
    } catch {
      return false;
    }
  });
}

/** Carpeta local de plantillas de Gráficos esenciales (MOGRT) de Premiere. */
export function carpetaMogrt(plataforma = process.platform) {
  if (plataforma === 'darwin') return path.join(casa(), 'Library', 'Application Support', 'Adobe', 'Common', 'Motion Graphics Templates');
  if (plataforma === 'win32') return path.join(appData(), 'Adobe', 'Common', 'Motion Graphics Templates');
  return null;
}

/** Versiones de Premiere Pro y After Effects instaladas (solo se informan). */
export function appsAdobe(plataforma = process.platform) {
  const raices = plataforma === 'darwin' ? ['/Applications']
    : plataforma === 'win32' ? [path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Adobe')] : [];
  const encontradas = [];
  for (const raiz of raices) {
    let nombres = [];
    try {
      nombres = fs.readdirSync(raiz);
    } catch { /* no existe */ }
    encontradas.push(...nombres.filter((n) => /^Adobe (Premiere Pro|After Effects) \d{4}/.test(n)));
  }
  return encontradas.sort();
}

/** «macOS 15» o «Windows 11 (26100)», a partir de os.release(). */
export function nombreSistema(plataforma = process.platform, release = os.release()) {
  const [mayor, , compilacion] = release.split('.').map(Number);
  // Darwin 22 = macOS 13 … Darwin 24 = macOS 15; desde Darwin 25 Apple numera por año (macOS 26).
  if (plataforma === 'darwin') {
    const version = mayor >= 25 ? mayor + 1 : mayor - 9;
    return { nombre: `macOS ${version}`, version };
  }
  if (plataforma === 'win32') return { nombre: `Windows ${compilacion >= 22000 ? 11 : 10} (${compilacion})`, version: compilacion };
  return { nombre: `${plataforma} ${release}`, version: mayor };
}

/** ¿Cumple el mínimo? macOS 13+ (Darwin 22) · Windows 10 22H2 (compilación 19045) u 11 · 64 bits. */
export function sistemaCumple(plataforma = process.platform, release = os.release(), arquitectura = process.arch) {
  const { nombre, version } = nombreSistema(plataforma, release);
  const bits = ['x64', 'arm64'].includes(arquitectura);
  const cumple = plataforma === 'darwin' ? version >= 13 : plataforma === 'win32' ? version >= 19045 : true;
  return { nombre, cumple: cumple && bits, motivo: !bits ? 'hace falta un sistema de 64 bits' : !cumple ? 'el sistema es más viejo que el mínimo (macOS 13 o Windows 10 22H2)' : null };
}

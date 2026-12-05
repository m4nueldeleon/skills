// Ejecutar programas (ffmpeg, ffprobe, git, gh…) sin shell, igual en Mac, Windows y Linux.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const LIMITE_SALIDA = 8 * 1024 * 1024;
const MINUTOS = 60 * 1000;

/**
 * Corre un programa y devuelve { codigo, salida, error }. Nunca lanza por un código distinto de 0: quien llama decide.
 * Lanza solo si el programa no existe o no se pudo iniciar (codigo 127 en el error).
 */
export function ejecutar(programa, argumentos = [], opciones = {}) {
  const { tiempoMs = 60 * MINUTOS, cwd, heredar = false, entorno } = opciones;
  // La ruta completa se resuelve antes de lanzar: en Windows, un nombre simple podría tomar un .exe de la carpeta
  // actual (por ejemplo, uno que venga dentro de un ZIP) antes que el del PATH.
  const exe = path.isAbsolute(programa) || /[\\/]/.test(programa) ? programa : buscarPrograma(programa);
  if (!exe) {
    const fallo = new Error(`No se pudo iniciar «${programa}»: no está instalado o no está en el PATH.`);
    fallo.codigo = 127;
    return Promise.reject(fallo);
  }
  return new Promise((resolver, rechazar) => {
    const proceso = spawn(exe, argumentos, {
      cwd,
      shell: false,
      windowsHide: true,
      env: { ...process.env, ...entorno },
      stdio: heredar ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    });
    let salida = '';
    let error = '';
    const reloj = setTimeout(() => proceso.kill('SIGTERM'), tiempoMs);
    proceso.stdout?.on('data', (dato) => { salida = (salida + dato).slice(-LIMITE_SALIDA); });
    proceso.stderr?.on('data', (dato) => { error = (error + dato).slice(-LIMITE_SALIDA); });
    proceso.on('error', (causa) => {
      clearTimeout(reloj);
      const fallo = new Error(`No se pudo iniciar «${programa}»: ${causa.message}`);
      fallo.codigo = causa.code === 'ENOENT' ? 127 : 126;
      rechazar(fallo);
    });
    proceso.on('close', (codigo, senal) => {
      clearTimeout(reloj);
      resolver({ codigo: codigo ?? (senal ? 124 : 1), salida, error });
    });
  });
}

/** Ruta del programa si está en el PATH (con las extensiones de Windows), o null. */
export function buscarPrograma(nombre, rutaPath = process.env.PATH ?? '') {
  const extensiones = process.platform === 'win32'
    ? ['', ...(process.env.PATHEXT ?? '.EXE;.CMD;.BAT').split(';').map((e) => e.toLowerCase())]
    : [''];
  for (const dir of rutaPath.split(path.delimiter).filter(Boolean)) {
    for (const ext of extensiones) {
      const candidato = path.join(dir, nombre + ext);
      try {
        if (fs.statSync(candidato).isFile()) return candidato;
      } catch {
        // Los alias de apps de Windows (winget.exe en WindowsApps) no se pueden «stat»; basta con que existan.
        try {
          if (process.platform === 'win32' && fs.lstatSync(candidato)) return candidato;
        } catch { /* no está aquí */ }
      }
    }
  }
  return null;
}

// FFMPEG_RUTA y FFPROBE_RUTA permiten usar un ffmpeg que no está en el PATH (por ejemplo, uno portátil).
export const binFfmpeg = () => process.env.FFMPEG_RUTA || 'ffmpeg';
export const binFfprobe = () => process.env.FFPROBE_RUTA || 'ffprobe';

export const ffmpeg = (args, opciones) => ejecutar(binFfmpeg(), ['-hide_banner', '-nostdin', ...args], opciones);

/** Lo que trae el ffmpeg instalado: versión, codificadores y filtros. null si no está. */
export async function capacidadesFfmpeg() {
  try {
    const [version, codificadores, filtros] = await Promise.all([
      ejecutar(binFfmpeg(), ['-hide_banner', '-version'], { tiempoMs: MINUTOS }),
      ejecutar(binFfmpeg(), ['-hide_banner', '-encoders'], { tiempoMs: MINUTOS }),
      ejecutar(binFfmpeg(), ['-hide_banner', '-filters'], { tiempoMs: MINUTOS }),
    ]);
    const nombres = (texto, patron) => new Set([...texto.matchAll(patron)].map((m) => m[1]));
    return {
      version: version.salida.match(/ffmpeg version (\S+)/)?.[1] ?? 'desconocida',
      codificadores: nombres(codificadores.salida, /^\s*[VAS][\w.]{5}\s+(\S+)/gm),
      filtros: nombres(filtros.salida, /^\s*[\w.|]{2,4}\s+(\w+)\s+\S+->\S+/gm),
    };
  } catch {
    return null;
  }
}

export const FILTROS_AUDITORIA = ['ebur128', 'blackdetect', 'freezedetect', 'silencedetect', 'scale', 'tile', 'fps'];

/** ¿Está ffprobe? Devuelve su versión o null. */
export async function versionFfprobe() {
  try {
    const r = await ejecutar(binFfprobe(), ['-hide_banner', '-version'], { tiempoMs: MINUTOS });
    return r.salida.match(/ffprobe version (\S+)/)?.[1] ?? null;
  } catch {
    return null;
  }
}

const fraccion = (texto) => {
  const [a, b] = String(texto ?? '').split('/').map(Number);
  return b ? a / b : Number.isFinite(a) ? a : NaN;
};

/** Datos técnicos de un video con ffprobe. Lanza un error claro si no se puede leer. */
export async function probar(ruta) {
  const r = await ejecutar(binFfprobe(), ['-v', 'error', '-protocol_whitelist', 'file', '-show_streams', '-show_format', '-of', 'json', ruta], { tiempoMs: 5 * MINUTOS });
  if (r.codigo !== 0) throw new Error(`ffprobe no pudo leer ${path.basename(ruta)}: ${r.error.trim().slice(-400)}`);
  const datos = JSON.parse(r.salida);
  const video = datos.streams?.find((s) => s.codec_type === 'video' && s.disposition?.attached_pic !== 1);
  const audio = datos.streams?.find((s) => s.codec_type === 'audio');
  const duracion = Number(datos.format?.duration ?? video?.duration);
  return {
    duracion,
    bytes: Number(datos.format?.size) || fs.statSync(ruta).size,
    bitrateTotal: Number(datos.format?.bit_rate) || null,
    video: video ? {
      codec: video.codec_name,
      perfil: video.profile ?? null,
      ancho: Number(video.width),
      alto: Number(video.height),
      fps: fraccion(video.avg_frame_rate) || fraccion(video.r_frame_rate),
      bitrate: Number(video.bit_rate) || null,
      pixeles: video.pix_fmt ?? null,
    } : null,
    audio: audio ? {
      codec: audio.codec_name,
      hz: Number(audio.sample_rate),
      canales: Number(audio.channels),
      bitrate: Number(audio.bit_rate) || null,
    } : null,
  };
}

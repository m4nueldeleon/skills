// Lectura de lo que reportan los filtros de ffmpeg y evaluación contra el estándar del equipo. Funciones puras:
// reciben texto o números y devuelven datos, sin tocar archivos (así se prueban sin video).

export const UMBRALES = Object.freeze({
  lufsObjetivo: -14,
  lufsTolerancia: 0.5,
  picoMaximoDbtp: -1.5,
  // Mbps para 1920×1080 (y 1080×1920); se escalan por el número de píxeles para otros tamaños.
  bitrateFalla: 8,
  bitrateMinimoBueno: 12,
  bitrateMaximoBueno: 20,
  negroFallaS: 1.0,
  silencioFallaS: 1.0,
  bordeInicioS: 0.3,
  bordeFinalS: 0.75,
  congeladoMitad: 0.5,
  toleranciaDuracionS: 0.5,
});

export const FILTRO_NEGROS = 'blackdetect=d=0.08:pix_th=0.10';
export const FILTRO_CONGELADO = 'freezedetect=n=0.0008:d=2.5';
export const FILTRO_SILENCIO = 'silencedetect=noise=-50dB:d=0.5';
export const FILTRO_SONORIDAD = 'ebur128=peak=true:framelog=quiet';

/** 75.4 → «1:15.40». */
export function mmss(segundos) {
  if (!Number.isFinite(segundos)) return '?';
  const s = Math.max(0, segundos);
  const minutos = Math.floor(s / 60);
  return `${minutos}:${(s - minutos * 60).toFixed(2).padStart(5, '0')}`;
}

/** Resumen de ebur128 (el bloque «Summary:» al final): integrado, rango y pico verdadero. */
export function leerSonoridad(texto) {
  const inicio = texto.lastIndexOf('Summary:');
  if (inicio < 0) return { integrado: null, rango: null, picoVerdadero: null };
  const resumen = texto.slice(inicio);
  const numero = (patron) => {
    const m = resumen.match(patron);
    if (!m) return null;
    return m[1] === '-inf' ? -Infinity : Number.isFinite(Number(m[1])) ? Number(m[1]) : null;
  };
  return {
    integrado: numero(/I:\s+(-?[\d.]+|-inf) LUFS/),
    rango: numero(/LRA:\s+(-?[\d.]+) LU\b/),
    picoVerdadero: numero(/Peak:\s+(-?[\d.]+|-inf) dBFS/),
  };
}

/** Intervalos de blackdetect: «black_start:1.5 black_end:2.5 black_duration:1». */
export function leerNegros(texto) {
  return [...texto.matchAll(/black_start:\s*([\d.]+)\s+black_end:\s*([\d.]+)/g)]
    .map((m) => ({ inicio: Number(m[1]), fin: Number(m[2]) }));
}

// freezedetect y silencedetect escriben el inicio y el fin en renglones distintos; si el archivo termina dentro de
// un intervalo, no escriben el fin: se cierra con la duración del archivo.
function emparejar(texto, patronInicio, patronFin, duracion) {
  const eventos = [
    ...[...texto.matchAll(patronInicio)].map((m) => ({ tipo: 'inicio', t: Number(m[1]), i: m.index })),
    ...[...texto.matchAll(patronFin)].map((m) => ({ tipo: 'fin', t: Number(m[1]), i: m.index })),
  ].sort((a, b) => a.i - b.i);
  const intervalos = [];
  let abierto = null;
  for (const e of eventos) {
    if (e.tipo === 'inicio') abierto = e.t;
    else if (abierto !== null) {
      intervalos.push({ inicio: abierto, fin: e.t });
      abierto = null;
    }
  }
  if (abierto !== null && Number.isFinite(duracion)) intervalos.push({ inicio: abierto, fin: duracion, hastaElFinal: true });
  return intervalos;
}

export const leerCongelados = (texto, duracion) =>
  emparejar(texto, /freeze_start:\s*([\d.]+)/g, /freeze_end:\s*([\d.]+)/g, duracion);

export const leerSilencios = (texto, duracion) =>
  emparejar(texto, /silence_start:\s*(-?[\d.]+)/g, /silence_end:\s*([\d.]+)/g, duracion)
    .map((x) => ({ ...x, inicio: Math.max(0, x.inicio) }));

const hallazgo = (nivel, clave, mensaje, extra = {}) => ({ nivel, clave, mensaje, ...extra });

function evaluarSonido({ integrado, picoVerdadero }, salida) {
  const u = UMBRALES;
  if (integrado === null || !Number.isFinite(integrado)) {
    salida.push(hallazgo('FALLA', 'sonoridad', 'No pude medir la sonoridad: ¿el archivo trae audio con sonido?'));
  } else if (Math.abs(integrado - u.lufsObjetivo) > u.lufsTolerancia) {
    salida.push(hallazgo('FALLA', 'sonoridad', `Sonoridad ${integrado} LUFS; la meta es ${u.lufsObjetivo} ±${u.lufsTolerancia}. Revisa la normalización de sonoridad al exportar.`));
  } else {
    salida.push(hallazgo('OK', 'sonoridad', `Sonoridad ${integrado} LUFS (meta ${u.lufsObjetivo} ±${u.lufsTolerancia}).`));
  }
  if (picoVerdadero === null) {
    salida.push(hallazgo('FALLA', 'pico', 'No pude medir el pico verdadero.'));
  } else if (picoVerdadero > u.picoMaximoDbtp) {
    salida.push(hallazgo('FALLA', 'pico', `Pico verdadero ${picoVerdadero} dBTP; el tope es ${u.picoMaximoDbtp} medido en el archivo final. Baja el pico máximo de la normalización a −2.0.`));
  } else {
    salida.push(hallazgo('OK', 'pico', `Pico verdadero ${picoVerdadero} dBTP (tope ${u.picoMaximoDbtp}).`));
  }
}

function evaluarFormato(probe, formato, salida) {
  const v = probe.video;
  if (!v) return salida.push(hallazgo('FALLA', 'video', 'El archivo no trae imagen.'));
  const [anchoMeta, altoMeta] = formato === 'vertical' ? [1080, 1920] : [1920, 1080];
  const proporcion = v.ancho / v.alto;
  if (v.ancho === anchoMeta && v.alto === altoMeta) {
    salida.push(hallazgo('OK', 'tamano', `${v.ancho}×${v.alto}.`));
  } else if (Math.abs(proporcion - anchoMeta / altoMeta) < 0.01) {
    salida.push(hallazgo('AVISO', 'tamano', `${v.ancho}×${v.alto}: la proporción está bien, pero el estándar es ${anchoMeta}×${altoMeta}.`));
  } else {
    salida.push(hallazgo('FALLA', 'tamano', `${v.ancho}×${v.alto} no es ${formato} (se esperaba ${anchoMeta}×${altoMeta}).`));
  }
  if (v.codec !== 'h264') salida.push(hallazgo('AVISO', 'codec', `El video va en ${v.codec}; el estándar es H.264.`));
  if (!probe.audio) return salida.push(hallazgo('FALLA', 'audio', 'El archivo no trae audio.'));
  if (probe.audio.codec !== 'aac') salida.push(hallazgo('AVISO', 'codec-audio', `El audio va en ${probe.audio.codec}; el estándar es AAC.`));
  if (probe.audio.hz !== 48000) salida.push(hallazgo('AVISO', 'muestreo', `El audio va a ${probe.audio.hz} Hz; el estándar es 48000.`));
  return evaluarBitrate(probe, salida);
}

/** Bitrate del video en Mbps: el del flujo, o el total menos el audio si el contenedor no lo dice. */
export function bitrateVideoMbps(probe) {
  if (probe.video?.bitrate) return probe.video.bitrate / 1e6;
  const total = probe.bitrateTotal || (probe.bytes * 8) / probe.duracion;
  return Number.isFinite(total) ? (total - (probe.audio?.bitrate ?? 0)) / 1e6 : null;
}

function evaluarBitrate(probe, salida) {
  const mbps = bitrateVideoMbps(probe);
  if (mbps === null) return salida.push(hallazgo('AVISO', 'bitrate', 'No pude medir el bitrate del video.'));
  const escala = (probe.video.ancho * probe.video.alto) / (1920 * 1080);
  const [falla, bueno, maximo] = [UMBRALES.bitrateFalla, UMBRALES.bitrateMinimoBueno, UMBRALES.bitrateMaximoBueno].map((x) => x * escala);
  const texto = `Video a ${mbps.toFixed(1)} Mbps`;
  if (mbps < falla) salida.push(hallazgo('FALLA', 'bitrate', `${texto}: con menos de ${falla.toFixed(0)} Mbps la cara se ve cerosa en planos cerrados. Exporta a 14 (máximo 16).`));
  else if (mbps < bueno) salida.push(hallazgo('AVISO', 'bitrate', `${texto}: por debajo de los ${bueno.toFixed(0)}–16 del estándar.`));
  else if (mbps > maximo) salida.push(hallazgo('AVISO', 'bitrate', `${texto}: más pesado de lo necesario (estándar 12–16).`));
  else salida.push(hallazgo('OK', 'bitrate', `${texto}.`));
  return salida;
}

function evaluarIntervalos({ negros, congelados, silencios }, duracion, salida) {
  const u = UMBRALES;
  const enBorde = (x) => x.fin <= u.bordeInicioS || x.inicio >= duracion - u.bordeFinalS;
  for (const x of negros) {
    const largo = x.fin - x.inicio;
    const nivel = largo >= u.negroFallaS && !enBorde(x) ? 'FALLA' : 'AVISO';
    const motivo = nivel === 'FALLA' ? 'probable hueco en la línea de tiempo' : 'revisa que sea un fundido a propósito';
    salida.push(hallazgo(nivel, 'negro', `Negro ${mmss(x.inicio)} → ${mmss(x.fin)} (${largo.toFixed(2)} s): ${motivo}.`, { inicio: x.inicio, fin: x.fin }));
  }
  for (const x of congelados) {
    const largo = x.fin - x.inicio;
    const nivel = largo >= duracion * u.congeladoMitad ? 'FALLA' : 'AVISO';
    salida.push(hallazgo(nivel, 'congelado', `Imagen quieta ${mmss(x.inicio)} → ${mmss(x.fin)} (${largo.toFixed(1)} s): una lámina que se lee está bien; una toma congelada, no.`, { inicio: x.inicio, fin: x.fin }));
  }
  for (const x of silencios) {
    const largo = x.fin - x.inicio;
    if (enBorde(x)) continue;
    const nivel = largo >= u.silencioFallaS ? 'FALLA' : 'AVISO';
    salida.push(hallazgo(nivel, 'silencio', `Hueco de audio ${mmss(x.inicio)} → ${mmss(x.fin)} (${largo.toFixed(2)} s, bajo −50 dB): ni voz ni música.`, { inicio: x.inicio, fin: x.fin }));
  }
}

function evaluarReferencia(probe, referencia, tolerancia, salida) {
  if (!referencia) return;
  const diferencia = probe.duracion - referencia.duracion;
  const cuadro = 1 / (referencia.video?.fps || 30);
  const texto = `Duración ${mmss(probe.duracion)} contra ${mmss(referencia.duracion)} de la referencia (${diferencia >= 0 ? '+' : ''}${diferencia.toFixed(2)} s)`;
  if (Math.abs(diferencia) <= cuadro + 0.01) salida.push(hallazgo('OK', 'duracion', `${texto}.`));
  else if (Math.abs(diferencia) <= tolerancia) salida.push(hallazgo('AVISO', 'duracion', `${texto}: revisa que no se haya corrido nada.`));
  else salida.push(hallazgo('FALLA', 'duracion', `${texto}: el largo aprobado cambió. Si alguien lo pidió, usa --tolerancia-duracion y anótalo.`));
  const fpsA = probe.video?.fps;
  const fpsB = referencia.video?.fps;
  if (fpsA && fpsB && Math.abs(fpsA - fpsB) > 0.01) {
    salida.push(hallazgo('AVISO', 'cuadros', `${fpsA.toFixed(3)} cuadros por segundo contra ${fpsB.toFixed(3)} de la referencia.`));
  }
}

/** Todos los hallazgos de una exportación. `medidas` trae sonoridad e intervalos; `probe`, los datos de ffprobe. */
export function evaluar({ probe, medidas, referencia = null, formato = 'horizontal', toleranciaDuracion = UMBRALES.toleranciaDuracionS }) {
  const salida = [];
  evaluarFormato(probe, formato, salida);
  evaluarSonido(medidas.sonoridad, salida);
  evaluarIntervalos(medidas, probe.duracion, salida);
  evaluarReferencia(probe, referencia, toleranciaDuracion, salida);
  const fallas = salida.filter((h) => h.nivel === 'FALLA').length;
  const avisos = salida.filter((h) => h.nivel === 'AVISO').length;
  return { hallazgos: salida, fallas, avisos, pasa: fallas === 0 };
}

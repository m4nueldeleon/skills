// Argumentos de la línea de comandos y mensajes con semáforo, iguales en todos los scripts.

export class ErrorDeUso extends Error {}

/**
 * Lee argumentos. `definicion` = { valores: ['--salida', …], banderas: ['--json', …] }.
 * Acepta «--clave valor» y «--clave=valor». Lo que no empieza con «--» es posicional. Lanza ErrorDeUso si sobra algo.
 */
export function leerArgs(argv, { valores = [], banderas = [] } = {}) {
  const opciones = {};
  const posicionales = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      posicionales.push(arg);
      continue;
    }
    const [clave, enLinea] = arg.split(/=(.*)/s, 2);
    const nombre = clave.slice(2);
    if (banderas.includes(clave) || clave === '--ayuda' || clave === '--help') {
      opciones[nombre === 'help' ? 'ayuda' : nombre] = true;
    } else if (valores.includes(clave)) {
      const valor = enLinea ?? argv[++i];
      if (valor === undefined || (enLinea === undefined && valor.startsWith('--'))) throw new ErrorDeUso(`${clave} necesita un valor.`);
      opciones[nombre] = valor;
    } else {
      throw new ErrorDeUso(`Opción desconocida: ${clave} (usa --ayuda).`);
    }
  }
  return { opciones, posicionales };
}

export function numero(valor, nombre, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(valor);
  if (!Number.isFinite(n) || n < min || n > max) throw new ErrorDeUso(`${nombre} debe ser un número entre ${min} y ${max}.`);
  return n;
}

const COLORES = { OK: 32, AVISO: 33, PENDIENTE: 33, FALLA: 31, INFO: 90 };
const MARCAS = { OK: '✓', AVISO: '!', PENDIENTE: '…', FALLA: '✗', INFO: '·' };
const conColor = () => process.stdout.isTTY && !process.env.NO_COLOR;

/** «  ✓ texto» en verde, «  ✗ texto» en rojo… */
export function linea(nivel, texto) {
  const marca = MARCAS[nivel] ?? '·';
  const cuerpo = `  ${marca} ${texto}`;
  return conColor() ? `\x1b[${COLORES[nivel] ?? 0}m${cuerpo}\x1b[0m` : cuerpo;
}

export const imprimir = (nivel, texto) => console.log(linea(nivel, texto));

/** Envoltura de main: errores de uso → código 2; lo demás → el código que el error traiga, o 1. */
export async function correr(main, ayuda) {
  try {
    process.exitCode = (await main()) ?? 0;
  } catch (error) {
    if (error instanceof ErrorDeUso) {
      console.error(`✗ ${error.message}\n\n${ayuda}`);
      process.exitCode = 2;
    } else {
      console.error(`✗ ${error.message}`);
      process.exitCode = error.codigoSalida ?? 1;
    }
  }
}

/** Un error con su código de salida (por ejemplo, 4 si falta ffmpeg). */
export function errorConCodigo(mensaje, codigoSalida) {
  const error = new Error(mensaje);
  error.codigoSalida = codigoSalida;
  return error;
}

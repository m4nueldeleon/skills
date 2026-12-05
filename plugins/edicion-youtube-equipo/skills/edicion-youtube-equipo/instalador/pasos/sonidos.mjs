// Paso 5 · Efectos de sonido: se bajan de Mixkit por ID en cada computadora (su licencia no permite repartirlos
// dentro de una herramienta o plantilla), se verifica su SHA-256 y se recortan según sfx-mixkit.json.
import fs from 'node:fs';
import path from 'node:path';
import { esArchivo, existe, leerJson, rutaSegura } from '../../scripts/lib/archivos.mjs';
import { capacidadesFfmpeg } from '../../scripts/lib/procesos.mjs';
import { bajar } from '../lib/descargas.mjs';
import { procesarEfecto, urlDeEfecto } from '../lib/efectos.mjs';

function copiarAPlantilla(ctx, efecto, archivo) {
  const relativa = ctx.equipo?.kit?.carpeta_sfx_plantilla;
  const kit = path.join(ctx.trabajo, 'kit-privado');
  if (!relativa || !existe(kit)) return;
  const destino = path.join(kit, relativa, efecto.archivo);
  // Si el repositorio ya trae ese archivo, no se toca: así «git pull» nunca choca.
  if (existe(destino)) return;
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(archivo, destino);
}

/** La receta viene del repositorio público: se valida antes de usarla en rutas o en una URL. */
export function efectoValido(e) {
  return /^\d+$/.test(String(e.mixkit_id)) && ['wav', 'mp3'].includes(e.formato_fuente) && rutaSegura(e.archivo) && /^[0-9a-f]{64}$/.test(e.sha256_fuente ?? '');
}

async function rehacerUno(ctx, receta, efecto) {
  if (!efectoValido(efecto)) throw new Error('la receta de este efecto no es válida; no se usó');
  const salida = path.join(ctx.trabajo, 'materiales', 'sfx', efecto.archivo);
  if (!esArchivo(salida)) {
    const fuente = path.join(ctx.trabajo, 'materiales', 'sfx', '_fuentes', `${efecto.mixkit_id}.${efecto.formato_fuente}`);
    await bajar(urlDeEfecto(receta, efecto), fuente, { sha256: efecto.sha256_fuente });
    await procesarEfecto(fuente, salida, efecto);
  }
  copiarAPlantilla(ctx, efecto, salida);
}

export async function pasoSonidos(ctx) {
  const receta = leerJson(path.join(ctx.raiz, 'instalador', 'sfx-mixkit.json'));
  const conId = receta.efectos.filter((e) => e.mixkit_id);
  const sinId = receta.efectos.filter((e) => !e.mixkit_id);
  ctx.extra.efectosSinId = sinId.map((e) => `${e.archivo} (en Mixkit: «${e.nombre_en_mixkit}»)`);
  const faltan = conId.filter((e) => !esArchivo(path.join(ctx.trabajo, 'materiales', 'sfx', e.archivo)));
  if (sinId.length) ctx.aviso(`${sinId.length} efectos de la receta todavía no tienen ID de Mixkit; la lista queda en MI-INSTALACION.md`);
  if (!faltan.length) return ctx.ok(`${conId.length} efectos de sonido listos en materiales/sfx`);
  if (ctx.revisar) return ctx.pendiente(`Faltan ${faltan.length} de ${conId.length} efectos de sonido`, 'el instalador los baja de Mixkit y los recorta');
  if (!(await capacidadesFfmpeg())) return ctx.pendiente('Sin ffmpeg no se pueden preparar los efectos', 'termina el paso 1 y corre otra vez');
  let bien = 0;
  for (const efecto of faltan) {
    try {
      await rehacerUno(ctx, receta, efecto);
      bien++;
    } catch (error) {
      ctx.falla(`${efecto.archivo}: ${error.message}`);
    }
  }
  ctx.ok(`${bien} de ${faltan.length} efectos preparados en ${path.join(ctx.trabajo, 'materiales', 'sfx')} (licencia: ${receta.licencia})`);
}

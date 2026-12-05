// Paso 9 · Verificación: el semáforo del entorno, una auditoría de prueba sobre un clip sintético y el resumen en
// EdicionYouTube/MI-INSTALACION.md.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { comoTexto, revisarEntorno } from '../../scripts/lib/entorno.mjs';
import { ejecutar, ffmpeg } from '../../scripts/lib/procesos.mjs';

async function auditoriaDePrueba(ctx) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-edicion-'));
  try {
    const clip = path.join(dir, 'prueba.mp4');
    const g = await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=1920x1080:rate=30:duration=2', '-f', 'lavfi', '-i', 'sine=frequency=1000:duration=2:sample_rate=48000',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', clip]);
    if (g.codigo !== 0) return ctx.falla('ffmpeg no pudo crear el clip de prueba', `revisa el registro (${ctx.registro})`);
    const script = path.join(ctx.raiz, 'scripts', 'auditar-export.mjs');
    const r = await ejecutar(process.execPath, [script, clip, '--salida', path.join(dir, 'a.json')], { tiempoMs: 5 * 60 * 1000 });
    // 0 o 1 = la auditoría corrió completa (el clip de prueba no tiene por qué pasar el estándar).
    return [0, 1].includes(r.codigo) ? ctx.ok('La auditoría corre en esta computadora') : ctx.falla(`La auditoría de prueba terminó con código ${r.codigo}`, (r.error || r.salida).trim().split('\n').pop());
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function resumen(ctx, entorno) {
  const lineas = [
    '# Mi instalación del kit de edición', '',
    `Fecha: ${new Date().toLocaleString('es-MX')} · ${os.platform()} ${os.release()} · Node ${process.versions.node}`, '',
    '## Dónde está cada cosa', '',
    `- Carpeta de trabajo: \`${ctx.trabajo}\``,
    `- Herramientas: \`${path.join(ctx.trabajo, 'herramientas')}\` (ahí corren los comandos de GUIA.md §5 y §6)`,
    `- Efectos de sonido: \`${path.join(ctx.trabajo, 'materiales', 'sfx')}\``,
    `- Plantillas: \`${path.join(ctx.trabajo, 'kit-privado')}\``,
    `- Materiales compartidos: \`${ctx.extra.carpetaMateriales ?? '(pendiente)'}\``, '',
    '## Resultado de cada paso', '', '```text',
    ...ctx.reporte.map((x) => `[${x.paso}] ${comoTexto(x)}`), '```', '',
    '## Semáforo final', '', '```text', ...entorno.resultados.map(comoTexto), '```', '',
  ];
  if (ctx.extra.efectosSinId?.length) {
    lineas.push('## Efectos de sonido sin ID de Mixkit (todavía)', '', 'La plantilla usa otra variante de la misma función mientras se encuentran:', '', ...ctx.extra.efectosSinId.map((e) => `- ${e}`), '');
  }
  lineas.push(`Registro completo: \`${ctx.registro}\``, '');
  return lineas.join('\n');
}

export async function pasoVerificacion(ctx) {
  const entorno = await revisarEntorno({ trabajo: ctx.trabajo, equipo: ctx.equipoRuta ?? undefined, raiz: ctx.raiz });
  const bloquea = entorno.resultados.filter((x) => x.nivel === 'FALLA');
  for (const x of bloquea) ctx.falla(x.texto, x.arreglo);
  if (!bloquea.length) ctx.ok(`Semáforo: ${entorno.codigo === 0 ? 'verde' : 'amarillo (pendientes arriba)'}`);
  if (ctx.revisar) return;
  await auditoriaDePrueba(ctx);
  const destino = path.join(ctx.trabajo, 'MI-INSTALACION.md');
  fs.writeFileSync(destino, resumen(ctx, entorno));
  ctx.ok(`Resumen en ${destino}`);
}

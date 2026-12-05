// MANIFIESTO.json de la carpeta compartida: { "archivos": [{ "ruta", "bytes", "sha256", "origen", "licencia" }] }.
import fs from 'node:fs';
import path from 'node:path';
import { rutaSegura, sha256Archivo } from '../../scripts/lib/archivos.mjs';

export { rutaSegura };

/** Compara la carpeta contra el manifiesto. Con `rapido`, solo tamaños. */
export async function verificarManifiesto(raiz, manifiesto, { rapido = false } = {}) {
  const resultado = { revisados: 0, faltan: [], distintos: [], invalidas: [] };
  for (const a of manifiesto?.archivos ?? []) {
    if (!rutaSegura(a.ruta)) {
      resultado.invalidas.push(String(a.ruta));
      continue;
    }
    const ruta = path.join(raiz, a.ruta);
    let datos;
    try {
      datos = fs.statSync(ruta);
    } catch {
      resultado.faltan.push(a.ruta);
      continue;
    }
    resultado.revisados++;
    if (datos.size !== a.bytes) resultado.distintos.push(a.ruta);
    else if (!rapido && a.sha256 && (await sha256Archivo(ruta)) !== a.sha256) resultado.distintos.push(a.ruta);
  }
  return resultado;
}

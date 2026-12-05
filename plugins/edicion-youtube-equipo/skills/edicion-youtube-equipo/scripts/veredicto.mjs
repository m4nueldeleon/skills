#!/usr/bin/env node
// Veredicto del equipo: amarra el sha256 de UNA exportación a su auditoría técnica, al checklist del editor y al visto
// bueno de quien revisa. Lo que no pasa no se sube; lo que cambió después del visto bueno, tampoco.
import fs from 'node:fs';
import path from 'node:path';
import { escribirJson, esArchivo, existe, hermano, leerJson, sha256Archivo } from './lib/archivos.mjs';
import { CASILLAS, leerChecklist, plantillaChecklist } from './lib/checklist.mjs';
import { ErrorDeUso, correr, imprimir, leerArgs } from './lib/consola.mjs';
import { cargarEquipo, esCarpetaAutopublicacion, esRevisor } from './lib/equipo.mjs';

export const LISTA = 'LISTA PARA VISTO BUENO';
export const NO_PASA = 'NO PASA';
const RECHAZO = 6;

const AYUDA = `Uso: node scripts/veredicto.mjs ORDEN VIDEO [opciones]

Órdenes:
  checklist VIDEO                 Crea VIDEO.checklist.md para marcar con [x] (no pisa uno existente; --forzar sí)
  emitir VIDEO                    Junta sha256 + VIDEO.auditoria.json + VIDEO.checklist.md → VIDEO.veredicto.json
      --auditoria RUTA  --checklist RUTA  --marcar-no-pasa (si no pasa, renombra el video a NO-PASA-…)
  aprobar VIDEO --por QUIEN --cita "…" [--cuando "AAAA-MM-DD HH:MM"]
                                  Anota el visto bueno de quien revisa (equipo.json → roles.revisores) a ESTE archivo
  comprobar VIDEO --destino CARPETA|youtube
                                  0 si el veredicto es de este archivo, está aprobado y el destino no es la carpeta
                                  que publica sola; ${RECHAZO} si no. «--destino youtube» = subida a mano en Studio

Opciones comunes: --equipo RUTA (equipo.json) · --ayuda
Códigos: 0 lista o aprobada · 1 no pasa o se niega · 2 uso · ${RECHAZO} comprobar rechaza`;

const rutaVeredicto = (video) => hermano(video, '.veredicto.json');

function videoExistente(ruta) {
  if (!ruta) throw new ErrorDeUso('Falta el video.');
  const video = path.resolve(ruta);
  if (!esArchivo(video)) throw new ErrorDeUso(`No encuentro ${video}.`);
  return video;
}

/** Nada se escribe ni se renombra dentro de la carpeta que publica sola. Devuelve el equipo (o null). */
function candadoDelVideo(video, opciones) {
  const equipo = cargarEquipo({ ruta: opciones.equipo });
  if (equipo?.datos && esCarpetaAutopublicacion(video, equipo.datos)) {
    const error = new Error('El video está dentro de la carpeta que publica sola: sácalo de ahí de inmediato y avisa a la coordinación.');
    error.codigoSalida = 1;
    throw error;
  }
  return equipo;
}

async function ordenChecklist(video, opciones) {
  candadoDelVideo(video, opciones);
  const destino = path.resolve(opciones.checklist ?? hermano(video, '.checklist.md'));
  if (existe(destino) && !opciones.forzar) {
    imprimir('INFO', `Ya existe ${destino}: márcalo ahí (o usa --forzar para empezar de cero).`);
    return 0;
  }
  const sha = await sha256Archivo(video);
  fs.writeFileSync(destino, plantillaChecklist(path.basename(video), sha));
  imprimir('OK', `Checklist en ${destino}. Marca con [x] lo que comprobaste en este archivo y luego: veredicto.mjs emitir`);
  return 0;
}

function motivosDeAuditoria(auditoria, sha, rutaAuditoria) {
  if (!auditoria) return [`Falta la auditoría técnica (${path.basename(rutaAuditoria)}): corre auditar-export.mjs primero.`];
  if (auditoria.archivo?.sha256 !== sha) return ['La auditoría es de otro archivo (el sha256 no coincide): vuelve a auditar ESTA exportación.'];
  return (auditoria.resultado?.hallazgos ?? []).filter((h) => h.nivel === 'FALLA').map((h) => `Auditoría: ${h.mensaje}`);
}

function motivosDeChecklist(lectura, sha, rutaChecklist) {
  if (!lectura) return [`Falta el checklist (${path.basename(rutaChecklist)}): créalo con «veredicto.mjs checklist» y márcalo.`];
  const motivos = [];
  if (lectura.sha256 !== sha) motivos.push('El checklist no es de este archivo (falta su línea «sha256:» o es de otra exportación): créalo de nuevo con «veredicto.mjs checklist».');
  for (const id of lectura.pendientes) motivos.push(`Checklist: falta comprobar «${id}» (${CASILLAS.find((c) => c.id === id).texto}).`);
  return motivos;
}

async function ordenEmitir(video, opciones) {
  candadoDelVideo(video, opciones);
  const sha = await sha256Archivo(video);
  const rutaAuditoria = path.resolve(opciones.auditoria ?? hermano(video, '.auditoria.json'));
  const rutaChecklist = path.resolve(opciones.checklist ?? hermano(video, '.checklist.md'));
  const auditoria = esArchivo(rutaAuditoria) ? leerJson(rutaAuditoria) : null;
  const lectura = esArchivo(rutaChecklist) ? leerChecklist(fs.readFileSync(rutaChecklist, 'utf8')) : null;
  const motivos = [...motivosDeAuditoria(auditoria, sha, rutaAuditoria), ...motivosDeChecklist(lectura, sha, rutaChecklist)];
  const estado = motivos.length ? NO_PASA : LISTA;
  let rutaFinal = video;
  if (estado === NO_PASA && opciones['marcar-no-pasa'] && !path.basename(video).startsWith('NO-PASA-')) {
    rutaFinal = path.join(path.dirname(video), `NO-PASA-${path.basename(video)}`);
    if (existe(rutaFinal)) throw new Error(`Ya existe ${path.basename(rutaFinal)}: muévelo o bórralo antes de marcar este.`);
    fs.renameSync(video, rutaFinal);
  }
  const veredicto = {
    herramienta: 'veredicto', version: 1, fecha: new Date().toISOString(), estado, motivos,
    archivo: { nombre: path.basename(rutaFinal), ruta: rutaFinal, bytes: fs.statSync(rutaFinal).size, sha256: sha },
    auditoria: auditoria ? { ruta: rutaAuditoria, pasa: auditoria.resultado?.pasa ?? false, fallas: auditoria.resultado?.fallas ?? null, avisos: (auditoria.resultado?.hallazgos ?? []).filter((h) => h.nivel === 'AVISO').map((h) => h.mensaje) } : null,
    checklist: lectura ? { ruta: rutaChecklist, marcadas: lectura.marcadas, pendientes: lectura.pendientes } : null,
    aprobacion: null,
  };
  escribirJson(rutaVeredicto(rutaFinal), veredicto);
  if (estado === LISTA) {
    imprimir('OK', `${LISTA} · ${veredicto.archivo.nombre} (sha256 ${sha.slice(0, 12)}…)`);
    if (veredicto.auditoria.avisos.length) imprimir('AVISO', `${veredicto.auditoria.avisos.length} aviso(s) de la auditoría: menciónalos al pedir el visto bueno.`);
    imprimir('INFO', 'Manda el archivo y su .veredicto.json a quien revisa. Nadie lo sube antes de su visto bueno.');
    return 0;
  }
  imprimir('FALLA', `${NO_PASA} · ${veredicto.archivo.nombre}`);
  for (const m of motivos) imprimir('FALLA', m);
  if (rutaFinal !== video) imprimir('INFO', `Renombrado a ${path.basename(rutaFinal)} para que nadie lo suba por error.`);
  return 1;
}

function leerVeredicto(video) {
  const ruta = rutaVeredicto(video);
  if (!esArchivo(ruta)) return { error: `No hay veredicto para ${path.basename(video)}: corre «veredicto.mjs emitir» primero.` };
  return { veredicto: leerJson(ruta), ruta };
}

function horaLocal(texto) {
  const m = String(texto).trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/);
  if (!m) throw new ErrorDeUso('--cuando va como "AAAA-MM-DD HH:MM" (la hora en que lo aprobó).');
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
}

async function ordenAprobar(video, opciones) {
  if (!opciones.por || !opciones.cita) throw new ErrorDeUso('aprobar necesita --por "quién" y --cita "lo que dijo, literal".');
  const cuando = opciones.cuando ? horaLocal(opciones.cuando) : new Date();
  if (cuando.getTime() > Date.now() + 5 * 60 * 1000) throw new ErrorDeUso('--cuando está en el futuro.');
  const { veredicto, ruta, error } = leerVeredicto(video);
  if (error) return imprimir('FALLA', error), 1;
  const equipo = candadoDelVideo(video, opciones);
  if (!equipo?.datos || equipo.errores.length) {
    imprimir('FALLA', 'Sin un equipo.json válido no puedo comprobar que quien aprueba esté en roles.revisores. Consíguelo antes de aprobar.');
    return 1;
  }
  if (!esRevisor(opciones.por, equipo.datos)) {
    imprimir('FALLA', `«${opciones.por}» no está en roles.revisores de equipo.json (${equipo.datos.roles.revisores.join(', ')}). Solo ellos dan el visto bueno.`);
    return 1;
  }
  if (veredicto.estado !== LISTA) return imprimir('FALLA', `El veredicto dice ${veredicto.estado}: el visto bueno no levanta una falla. Se arregla y se vuelve a exportar.`), 1;
  const sha = await sha256Archivo(video);
  if (sha !== veredicto.archivo.sha256) return imprimir('FALLA', 'El archivo cambió después del veredicto (sha256 distinto): audita y emite de nuevo.'), 1;
  if (fs.statSync(video).mtimeMs > cuando.getTime() + 60 * 1000) {
    imprimir('FALLA', 'El archivo se escribió después de la hora del visto bueno: quien revisa vio otra versión. Enséñale esta, o corrige --cuando.');
    return 1;
  }
  veredicto.aprobacion = { por: opciones.por, cita: opciones.cita, cuando: cuando.toISOString(), registrado: new Date().toISOString(), sha256: sha };
  escribirJson(ruta, veredicto);
  imprimir('OK', `Aprobado por ${opciones.por} · ${path.basename(video)} (sha256 ${sha.slice(0, 12)}…). Vale solo para este archivo.`);
  return 0;
}

async function ordenComprobar(video, opciones) {
  const rechazo = (texto) => (imprimir('FALLA', texto), RECHAZO);
  if (!opciones.destino) return rechazo('Falta --destino: la carpeta a la que lo vas a copiar, o «youtube» si lo vas a subir a mano en Studio.');
  const equipo = cargarEquipo({ ruta: opciones.equipo });
  if (!equipo?.datos?.drive?.carpeta_autopublicacion || equipo.errores.length) return rechazo('Sin un equipo.json válido no puedo comprobar el candado de la carpeta que publica sola. Consíguelo antes de entregar.');
  if (esCarpetaAutopublicacion(video, equipo.datos)) return rechazo('El video está dentro de la carpeta que publica sola: sácalo de ahí de inmediato y avisa a la coordinación.');
  const { veredicto, error } = leerVeredicto(video);
  if (error) return rechazo(error);
  if (veredicto.estado !== LISTA) return rechazo(`El veredicto dice ${veredicto.estado}. No se sube.`);
  if (!veredicto.aprobacion) return rechazo('Falta el visto bueno de quien revisa (veredicto.mjs aprobar).');
  const sha = await sha256Archivo(video);
  if (sha !== veredicto.archivo.sha256 || sha !== veredicto.aprobacion.sha256) return rechazo('Este no es el archivo que se aprobó (sha256 distinto). No se sube.');
  const aYoutube = opciones.destino.trim().toLowerCase() === 'youtube';
  if (!aYoutube && esCarpetaAutopublicacion(opciones.destino, equipo.datos)) return rechazo('El destino es la carpeta que publica sola: copiar ahí es publicarlo en todas las redes. NO.');
  const adonde = aYoutube ? 'subirlo a mano en YouTube Studio' : `copiarlo a ${path.resolve(opciones.destino)}`;
  imprimir('OK', `Se puede ${adonde}: aprobado por ${veredicto.aprobacion.por} y es el mismo archivo (sha256 ${sha.slice(0, 12)}…).`);
  return 0;
}

async function main() {
  const { opciones, posicionales } = leerArgs(process.argv.slice(2), {
    valores: ['--auditoria', '--checklist', '--por', '--cita', '--cuando', '--destino', '--equipo'],
    banderas: ['--forzar', '--marcar-no-pasa'],
  });
  if (opciones.ayuda || !posicionales.length) return console.log(AYUDA), opciones.ayuda ? 0 : 2;
  const [orden, ruta, ...sobra] = posicionales;
  if (sobra.length) throw new ErrorDeUso(`Sobra: ${sobra.join(' ')}`);
  const ordenes = { checklist: ordenChecklist, emitir: ordenEmitir, aprobar: ordenAprobar, comprobar: ordenComprobar };
  if (!ordenes[orden]) throw new ErrorDeUso(`Orden desconocida «${orden}».`);
  return ordenes[orden](videoExistente(ruta), opciones);
}

await correr(main, AYUDA);

// equipo.json: los datos propios de la marca y del equipo. Llega aparte (nunca vive en un repositorio) y aquí solo se
// lee y se valida. Su forma está en instalador/equipo.ejemplo.json.
import path from 'node:path';
import { carpetaTrabajo, esArchivo, expandirRuta, leerJson, rutaReal, rutaSegura } from './archivos.mjs';

const CLAVES = new Set(['version', '_nota', 'marca', 'roles', 'drive', 'kit']);
const COLOR = /^#[0-9a-f]{6}$/i;
const REPO = /^[A-Za-z0-9][\w.-]*\/[A-Za-z0-9][\w.-]*$/;
const RUTAS_DEL_KIT = ['carpeta_plantilla', 'carpeta_sfx_plantilla', 'carpeta_adobe', 'carpeta_estilos'];
const ID_DRIVE = /^[\w-]+$/;
const SENALES_DE_EJEMPLO = ['tu-usuario/', 'NOMBRE DE LA CARPETA', 'ID-DE-LA-CARPETA'];

const texto = (v) => typeof v === 'string' && v.trim() !== '';

function validarMarca(marca = {}, errores, avisos) {
  if (!texto(marca.arroba) || !marca.arroba.startsWith('@')) errores.push('marca.arroba: falta o no empieza con «@».');
  if (!texto(marca.canal)) avisos.push('marca.canal: falta el nombre del canal.');
  for (const [clave, valor] of Object.entries(marca.paleta ?? {})) {
    if (!COLOR.test(String(valor))) errores.push(`marca.paleta.${clave}: «${valor}» no es un color #rrggbb.`);
  }
}

function validarRoles(roles = {}, errores) {
  const revisores = roles.revisores;
  if (!Array.isArray(revisores) || !revisores.length || !revisores.every(texto)) {
    errores.push('roles.revisores: hace falta una lista con al menos una persona o rol que da el visto bueno.');
  }
  if (!texto(roles.publica)) errores.push('roles.publica: falta quién publica en YouTube.');
}

function validarDrive(drive = {}, errores, avisos) {
  if (!texto(drive.carpeta_autopublicacion)) {
    errores.push('drive.carpeta_autopublicacion: falta el nombre de la carpeta que publica sola (sin él no hay candado).');
  }
  if (!texto(drive.ruta_local)) avisos.push('drive.ruta_local: falta la ruta de la carpeta compartida en esta computadora.');
  if (drive.carpeta_id !== undefined && !ID_DRIVE.test(String(drive.carpeta_id))) {
    errores.push('drive.carpeta_id: va solo el ID de la carpeta (letras, números, guiones), no el enlace completo.');
  }
}

/** { errores, avisos } de un equipo.json ya leído. Sin errores = se puede usar. */
export function validarEquipo(datos) {
  const errores = [];
  const avisos = [];
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return { errores: ['equipo.json debe ser un objeto JSON.'], avisos };
  if (datos.version !== 1) errores.push(`version: se esperaba 1 y dice «${datos.version}».`);
  for (const clave of Object.keys(datos)) if (!CLAVES.has(clave)) avisos.push(`«${clave}» no es una clave conocida; se ignora.`);
  validarMarca(datos.marca, errores, avisos);
  validarRoles(datos.roles, errores);
  validarDrive(datos.drive, errores, avisos);
  if (datos.kit?.repo !== undefined && !REPO.test(String(datos.kit.repo))) errores.push('kit.repo: va como «usuario/repositorio».');
  if (!datos.kit?.repo) avisos.push('kit.repo: falta el repositorio privado de plantillas.');
  for (const clave of RUTAS_DEL_KIT) {
    const valor = datos.kit?.[clave];
    if (valor !== undefined && !rutaSegura(valor)) errores.push(`kit.${clave}: va una ruta relativa dentro del kit (sin «..» ni raíz).`);
  }
  const crudo = JSON.stringify(datos);
  if (SENALES_DE_EJEMPLO.some((s) => crudo.includes(s))) avisos.push('Parece el archivo de ejemplo: pide a la coordinación el equipo.json real.');
  return { errores, avisos };
}

/**
 * Busca y lee equipo.json: la ruta pedida, EDICION_YOUTUBE_EQUIPO, <carpeta de trabajo>/equipo.json o ./equipo.json.
 * Devuelve { ruta, datos, errores, avisos } o null si no hay ninguno.
 */
export function cargarEquipo({ ruta, trabajo } = {}) {
  const candidatos = [ruta, process.env.EDICION_YOUTUBE_EQUIPO, path.join(carpetaTrabajo(trabajo), 'equipo.json'), path.resolve('equipo.json')]
    .filter(Boolean)
    .map((r) => expandirRuta(r));
  const encontrado = candidatos.find(esArchivo);
  if (!encontrado) {
    if (ruta) throw new Error(`No existe ${ruta}.`);
    return null;
  }
  const datos = leerJson(encontrado);
  return { ruta: encontrado, datos, ...validarEquipo(datos) };
}

// Sin acentos, sin mayúsculas, espacios simples y sin puntos ni espacios al final (Windows ignora «CARPETA.»).
const normalizar = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').toLowerCase();

/**
 * ¿La ruta está dentro de (o es) la carpeta que publica sola? Compara cada carpeta de la ruta tal cual y con los
 * enlaces resueltos (un enlace simbólico o una junction hacia esa carpeta también cuenta), sin acentos ni mayúsculas.
 */
export function esCarpetaAutopublicacion(ruta, equipo) {
  const nombre = equipo?.drive?.carpeta_autopublicacion;
  if (!texto(nombre)) return false;
  const buscado = normalizar(nombre);
  const contiene = (r) => r.split(/[\\/]+/).some((parte) => normalizar(parte) === buscado);
  return contiene(path.resolve(ruta)) || contiene(rutaReal(ruta));
}

/** ¿Quien aprueba está en roles.revisores? (sin acentos ni mayúsculas) */
export function esRevisor(quien, equipo) {
  const lista = equipo?.roles?.revisores ?? [];
  return lista.some((r) => normalizar(r) === normalizar(quien));
}

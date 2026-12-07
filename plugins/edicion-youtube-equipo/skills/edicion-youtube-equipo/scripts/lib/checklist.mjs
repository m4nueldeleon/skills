// Las casillas del veredicto. Deben ser las mismas de references/REGLAS-EDITOR.md §5 (una prueba lo comprueba).

export const CASILLAS = Object.freeze([
  ['voz-intacta', 'Los cortes de voz, el orden de los capítulos y lo que paga el título no se movieron (o el cambio se avisó y se aprobó)'],
  ['duracion', 'El largo es el aprobado (la auditoría no marca FALLA de duración)'],
  ['hoja-oido', 'Una persona oyó con audífonos cada pegue tocado y el inicio, una demo y el cierre completos: sin palabra mocha ni hueco'],
  ['cierre-completo', 'El video y cada reel terminan con la idea cerrada y la última palabra completa, con 0.18 s o más de aire'],
  ['sin-pausas-muertas', 'Ninguna pausa de más de 0.35 s entre frases sin justificar; las que hay están anotadas y avisadas'],
  ['texto-legible', 'Todo lo que se lee mide 52 px o más, nada está borroso y no hay textos chiquitos de relleno (sellos de fecha, subtítulos de adorno)'],
  ['zona-segura', 'Nada fuera de la zona segura ni encima de la cara; ningún texto se sale de su caja'],
  ['sin-cajas-vacias', 'Ninguna caja vacía ni un cuadro; ningún fundido cruzado entre dos textos'],
  ['escalas', 'Cámara ≤ 1.4× desde el original; ninguna pantalla estirada más de 1.1×'],
  ['efectos-en-silencio', 'Efectos solo en silencios (3–5 por minuto en el cuerpo, 10–14 en el minuto 1), ninguno encima de una palabra'],
  ['musica-bajo-voz', 'Música 18 dB o más bajo la voz, sin letra, cierre con energía'],
  ['ejemplos-reales', 'Todo ejemplo nombrado se ve y es el real; cada marca nombrada en pantalla con su logo real, ningún ícono genérico; sin rótulo «Imagen generada con IA»'],
  ['nombres-correctos', 'Cada nombre de producto o marca en pantalla y subtítulos está como en su fuente oficial; los cortes junto a un nombre propio se oyeron'],
  ['fotos-reales', 'Fotos de personas reales, aprobadas y reveladas; ninguna cara hecha con IA'],
  ['marca', 'Arroba, color de firma y letra de la plantilla; sin eyebrows ni colores puestos a mano'],
  ['animaciones-tiempo', 'Cada animación entra en su palabra y dura lo suficiente para leerse'],
  ['luz-camaras', 'Cámaras a ±5 % de luz entre sí, piel natural'],
  ['pantalla-final', 'Recuadros vacíos y música hasta el último cuadro'],
  ['editable-limpio', 'Pista de REFERENCIA apagada y 0 medios fuera de línea al exportar'],
  ['correcciones-anotadas', 'Cada corrección está en CORRECCIONES.md con su mm:ss'],
].map(([id, texto]) => Object.freeze({ id, texto })));

const RENGLON = /^\s*[-*]\s*\[( |x|X)\]\s*`?([a-z0-9-]+)`?/;
const HUELLA = /sha256:\s*([0-9a-f]{64})/;

/** El Markdown que marca el editor. Lleva el sha256 del archivo para que no se use con otra exportación. */
export function plantillaChecklist(nombreVideo, sha256) {
  return [
    `# Checklist del editor · ${nombreVideo}`,
    '',
    `sha256: ${sha256}`,
    '',
    'Marca con [x] solo lo que comprobaste en ESTE archivo. Si una casilla no aplica, márcala y escribe «no aplica» al',
    'final del renglón. El detalle de cada una está en references/REGLAS-EDITOR.md §5.',
    '',
    ...CASILLAS.map((c) => `- [ ] \`${c.id}\` · ${c.texto}`),
    '',
    'Revisó: ',
    '',
  ].join('\n');
}

/** { sha256, marcadas, pendientes, desconocidas } de un checklist ya marcado. */
export function leerChecklist(texto) {
  const marcadas = new Set();
  const vistas = new Set();
  const desconocidas = [];
  const ids = new Set(CASILLAS.map((c) => c.id));
  for (const linea of texto.split(/\r?\n/)) {
    const m = linea.match(RENGLON);
    if (!m) continue;
    const id = m[2];
    if (!ids.has(id)) {
      desconocidas.push(id);
      continue;
    }
    vistas.add(id);
    if (m[1].toLowerCase() === 'x') marcadas.add(id);
  }
  const pendientes = CASILLAS.map((c) => c.id).filter((id) => !marcadas.has(id));
  return { sha256: texto.match(HUELLA)?.[1] ?? null, marcadas: [...marcadas], pendientes, faltan: [...ids].filter((id) => !vistas.has(id)), desconocidas };
}

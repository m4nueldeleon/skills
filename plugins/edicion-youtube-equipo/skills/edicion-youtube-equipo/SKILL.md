---
name: edicion-youtube-equipo
description: Termina videos largos de YouTube en equipo con Premiere Pro y After Effects (Mac o Windows) a partir de un proyecto editable con capas por elemento. Abre el proyecto sin medios ni fuentes faltantes, aplica una plantilla de estilo, hace correcciones puntuales, exporta con el estándar (−14 LUFS, pico −1.5 dBTP) y audita la exportación con ffmpeg antes de que se suba. Además cubre reels, miniaturas, empaque y el instalador del kit. Úsala cuando digan «abre el editable», «corrige el minuto…», «exporta el video», «audita la exportación», «veredicto», «hoja de cuadros» o «instala el kit de edición». NO usar para cortar la voz, escribir guiones ni publicar por API.
---

# Edición de YouTube en equipo

Esta skill pone a todo el equipo en el mismo canal: dos o más editores, quien coordina el contenido y quien lleva las
redes trabajan con las mismas reglas, los mismos materiales y la misma puerta de calidad. El corte de voz y las
animaciones llegan hechos en un **proyecto editable** de Premiere. El equipo lo abre, lo ajusta, lo exporta y **vuelve
a auditar la exportación** antes de que alguien la suba.

**Para personas:** [GUIA.md](GUIA.md) explica todo paso a paso (instalar, abrir, corregir, exportar, auditar).
**Para Claude:** este archivo. Léelo completo antes de ayudar con un video.

## Lo que necesitas antes de empezar

1. **`equipo.json`.** Trae lo que es de la marca: canal, arroba, colores de firma, quién revisa, quién publica, la
   carpeta compartida de materiales, el repositorio privado y **el nombre de la carpeta que publica sola**. Llega por un
   mensaje de la coordinación y vive en la carpeta de trabajo (`EdicionYouTube/equipo.json`). **Nunca** va a un
   repositorio ni a un chat público. Si falta, pídelo; no lo inventes. La forma está en
   [instalador/equipo.ejemplo.json](instalador/equipo.ejemplo.json).
2. **El kit instalado.** `node scripts/revisar-entorno.mjs` sale en verde (o en amarillo con pendientes que no
   bloquean). Si no, el instalador: [instalador/](instalador/) y GUIA.md §1.
3. **Saber quién es quién.** Los nombres salen de `equipo.json → roles`. Si una tarea no dice quién la hace, la
   pregunta va a la coordinación.

## Reglas que no se rompen

El detalle, con sus medidas y su porqué, está en [references/REGLAS-EDITOR.md](references/REGLAS-EDITOR.md).

1. **Los cortes de voz no se mueven sin avisar.** Se hicieron en el valle de la onda y se oyeron uno por uno. Tampoco se
   cambian el orden de los capítulos ni lo que paga el título.
2. **El largo se queda en lo aprobado.** No se recorta para «agilizar». La auditoría compara la duración contra la
   referencia.
3. **Ninguna palabra mocha ni hueco de audio.** Cada pegue que se toca se oye de los dos lados con audífonos.
4. **Lo que se lee, grande y nítido.** 52 px o más, nada borroso ni «casi legible», nada encima de la cara, todo dentro
   de la zona segura (96 px a los lados, 54 arriba y abajo).
5. **Efectos de sonido solo en silencios de la voz.** 3–5 momentos por minuto en el cuerpo y 10–14 en el minuto 1.
   Ninguno encima de una palabra.
6. **La música siempre debajo:** 18 dB o más bajo la voz mientras se habla.
7. **Exportación con el estándar:** H.264 1920×1080, 12–16 Mbps, −14 LUFS ±0.5 y pico verdadero ≤ −1.5 dBTP
   **medido en el archivo final**.
8. **Lo que no pasa la auditoría no se sube.** Se renombra `NO-PASA-…` y se queda en la computadora.
9. **Nunca la carpeta que publica sola.** Su nombre está en `equipo.json → drive.carpeta_autopublicacion`. Copiar algo
   ahí equivale a publicarlo en todas las redes. Si cae algo por error, se borra de inmediato y se avisa.
10. **El visto bueno es para ESE archivo.** Lo da quien revisa (`roles.revisores`) sobre la exportación con su sha256. Si
    el archivo cambia, el visto bueno ya no vale.
11. **Fotos reales, aprobadas y reveladas; nunca una cara hecha con IA.** Logos reales. Nunca el rótulo «Imagen generada
    con IA» en pantalla: el aviso va en la casilla de YouTube.
12. **Nada horneado.** Ícono, efecto, transición o animación: cada uno se modifica pieza por pieza en Premiere.

## Reglas de todo video (7-dic-2026)

Valen para el video largo y para cada reel. Lo que ya cubren las reglas de arriba se queda con su medida, que es más
estricta (52 px, por ejemplo); esto es lo que se suma. Sus casillas están en REGLAS-EDITOR §5.

- **Logos reales en cada marca nombrada.** Toda marca o producto que se nombra en pantalla lleva su logo real
  (simple-icons, `@lobehub/icons-static-svg` o el brand kit oficial). Un ícono genérico o un emoji en su lugar es falla.
- **Gancho a una industria** (reels y apertura): le habla primero a una industria, no a un nicho estrecho, y en 3 s le
  dice a quien nunca te ha visto qué gana si se queda.
- **Cierre completo.** El video y cada reel terminan con la idea cerrada y la última palabra completa, con 0.18 s o más
  de aire. Nunca en «y», «de», «que» ni a media lista.
- **Sin pausas muertas.** Una pausa de más de 0.35 s entre frases es muerta, salvo una justificada (golpe, remate) y
  anotada. Como los cortes de voz no se mueven sin avisar, se anota con su `mm:ss` y se avisa a la coordinación.
- **Sin textos chiquitos de relleno:** ni sellos de fecha ni subtítulos de adorno, a ningún tamaño.
- **B-roll en cada ejemplo, de la mejor fuente:** material real del negocio → banco de materiales del equipo → stock con
  licencia → generado con IA (nunca una cara).
- **Nombres corregidos.** Si se dijo mal un nombre de producto o marca, el subtítulo y el gráfico lo escriben como en su
  fuente oficial y la palabra mocha se tapa o se avisa para cortarla. Cada corte junto a un nombre propio se oye (±1 s).
- **Stock premium, a mano.** Si el equipo tiene suscripción de stock premium (Envato u otra), se busca ahí primero (su
  buscador o su MCP) y se **descarga a mano**: sus términos prohíben descargar con bots o scripts. Claude entrega la
  lista: título, enlace y para qué `mm:ss`.

## El flujo de un video

| # | Paso | Quién | Puerta para pasar al siguiente |
|---|---|---|---|
| 1 | Recibir y abrir el editable | Editor | 0 medios fuera de línea, 0 fuentes faltantes, la secuencia dura lo mismo que la referencia |
| 2 | Aplicar la plantilla de estilo | Editor | La plantilla que eligió la coordinación (por video o por capítulo); dos capítulos seguidos nunca iguales |
| 3 | Correcciones puntuales | Editor | Cada corrección anotada con `mm:ss`, qué se veía u oía y qué se cambió |
| 4 | Reels y miniatura | Editor y coordinación | Reglas de REELS.md y MINIATURAS.md |
| 5 | Exportar | Editor | Ajustes de GUIA.md §4; nombre `<slug>-vN.mp4` |
| 6 | Auditar | Editor (con Claude) | `auditar-export.mjs` sin FALLA, hoja de cuadros revisada, hoja de oído oída, checklist completo |
| 7 | Veredicto y visto bueno | Editor → revisor | `veredicto.mjs` dice LISTA PARA VISTO BUENO; el revisor aprueba ese sha256 |
| 8 | Publicar y lanzar | Quien publica y community | Checklist de PUBLICAR.md; nunca la carpeta que publica sola |

### 1. Recibir y abrir el editable

- Se baja la carpeta **completa** del proyecto a `EdicionYouTube/proyectos/<slug>/`. No se separa ni se renombra nada
  adentro. Se instalan sus fuentes antes de abrir Premiere.
- Se importa el XML (Archivo → Importar / File → Import). Si pide medios, se usa «Vincular» (Link Media) y se apunta a
  cualquier archivo de la carpeta: Premiere encuentra los demás.
- El LEEME del editable manda: trae el mapa de pistas, la tabla de elementos y qué se puede tocar. Mapa general y
  recetas: [references/EDITABLE.md](references/EDITABLE.md).
- Antes de tocar nada: `node scripts/hoja-cuadros.mjs <referencia>.mp4` para tener la foto de cómo debe verse.

### 2. Aplicar la plantilla de estilo

Una plantilla de estilo es la piel completa de un video: paleta, letra, cómo entra y sale cada cosa, transiciones,
íconos y sonido. De cada plantilla salen dos entregas: la versión renderizada (para comparar) y el editable de
Premiere. Cómo se elige, qué queda fijo de la marca y el catálogo: [references/ESTILOS.md](references/ESTILOS.md).

### 3. Correcciones puntuales

| Pedido | Cómo se hace | Dónde está la receta |
|---|---|---|
| Mover, escalar o recortar un elemento | Controles de efectos (Effect Controls) → Movimiento / Recortar | EDITABLE.md §4 |
| Apagar un elemento | Clic derecho en el clip → Habilitar (Enable) | EDITABLE.md §4 |
| Cambiar cuánto dura | Arrastrar el borde del clip; nunca mover la voz | EDITABLE.md §4 |
| Cambiar un TEXTO o un color de un elemento animado | Pedir el re-render de ese elemento (su id está en la tabla del LEEME) o reemplazar su .mov | EDITABLE.md §5 |
| Cambiar una transición | Arrastrar otra transición nativa desde el panel Efectos | EDITABLE.md §4 |
| Cambiar o quitar un efecto de sonido | Su clip en las pistas A3+; los de reemplazo, de `materiales/sfx/` | SONIDO.md |

Cada corrección se anota en `proyectos/<slug>/CORRECCIONES.md` (`mm:ss · qué se veía u oía · qué se cambió`). Si un
pedido obliga a mover un corte de voz o el orden, **no se hace**: se avisa a la coordinación.

### 4. Reels y miniatura

- **Reels:** al menos 3 por video, cada uno con contexto, contenido concreto y resultado (60–120 s, 9:16).
  [references/REELS.md](references/REELS.md).
- **Miniatura:** foto real aprobada y revelada; caja recta que abraza la letra; jerarquía ≥ 1.6; máximo dos
  tratamientos de texto. [references/MINIATURAS.md](references/MINIATURAS.md).

### 5. Exportar

H.264, 1920×1080 a los cuadros por segundo de la secuencia, VBR de 2 pasadas a 14 Mbps (máximo 16), AAC 320 kbps a
48 kHz, normalización de sonoridad a −14 LUFS con pico verdadero en −2.0 (deja margen para que tras el códec quede
≤ −1.5). Nombre: `<slug>-vN.mp4` en `EdicionYouTube/exportaciones/`. Paso a paso con los nombres de los menús:
GUIA.md §4. Sonido y máster: [references/SONIDO.md](references/SONIDO.md).

### 6. Auditar (la puerta)

Desde la carpeta de esta skill (o desde `EdicionYouTube/herramientas/`, donde la deja el instalador):

```bash
node scripts/auditar-export.mjs exportaciones/<slug>-v1.mp4 --referencia proyectos/<slug>/<referencia>.mp4
node scripts/hoja-cuadros.mjs exportaciones/<slug>-v1.mp4
node scripts/veredicto.mjs checklist exportaciones/<slug>-v1.mp4      # crea el checklist para marcar
node scripts/veredicto.mjs emitir exportaciones/<slug>-v1.mp4         # tras marcar el checklist
```

- **La auditoría técnica** mide sonoridad, pico verdadero, bitrate, resolución, cuadros negros, imagen congelada,
  huecos de audio y la duración contra la referencia. Escribe `<video>.auditoria.json`.
- **La hoja de cuadros** saca un cuadro por segundo en mosaicos de un minuto. **Claude la mira** (lee las imágenes) y
  reporta texto chico, cosas sobre la cara, cajas vacías o elementos fuera de la zona segura, cada uno con su `mm:ss`.
- **La hoja de oído** la hace una persona: oye con audífonos cada pegue que se tocó y el inicio, una demo y el cierre
  completos. Claude no oye, así que nunca da esto por hecho.
- **El veredicto** junta el sha256 del archivo, la auditoría y el checklist de REGLAS-EDITOR en
  `<video>.veredicto.json`. Se niega a decir «LISTA PARA VISTO BUENO» si hay una FALLA, si falta una casilla o si la
  auditoría es de otro archivo.

### 7. Visto bueno y entrega

- Se manda al revisor el archivo y su veredicto. Si aprueba, anota en el mismo JSON quién y cuándo:
  `node scripts/veredicto.mjs aprobar <video> --por "<rol o nombre>" --cita "<lo que dijo>"`.
- Antes de copiar el archivo a cualquier carpeta: `node scripts/veredicto.mjs comprobar <video> --destino "<carpeta>"`
  (o `--destino youtube` antes de subirlo a mano en Studio). Sale con 0 solo si el veredicto es de ese archivo, está
  aprobado y el destino **no** es la carpeta que publica sola. Sin `equipo.json` válido, se niega.
- Lo que no pasa: `node scripts/veredicto.mjs emitir <video> --marcar-no-pasa` lo renombra `NO-PASA-…`.

### 8. Publicar y lanzar

Solo publica quien dice `equipo.json → roles.publica`, a mano en YouTube Studio, con el checklist de
[references/PUBLICAR.md](references/PUBLICAR.md): título, descripción, capítulos, subtítulos, pantalla final, casilla de
contenido alterado y el kit de lanzamiento (historia, carrusel y reels a la hora del estreno).

## Cómo ayuda Claude con esta skill

- **Guía, no adivina.** Claude no maneja Premiere: da el siguiente clic exacto con el nombre del panel en español y en
  inglés (la interfaz puede estar en cualquiera), y pide una captura si algo no cuadra.
- **Corre y lee los scripts.** Interpreta cada FALLA y AVISO con su `mm:ss` y la regla que rompe, y propone el arreglo
  en Premiere. Nunca edita a mano un `*.auditoria.json` ni un `*.veredicto.json`.
- **Mira las hojas de cuadros** con calma, minuto por minuto, contra REGLAS-EDITOR §2 (imagen).
- **No dice «listo»** si el veredicto no dice LISTA PARA VISTO BUENO, y nunca dice «aprobado» por su cuenta: el visto
  bueno lo da una persona de `roles.revisores`.
- **No toca lo que no es del equipo:** ni el corte de voz, ni el guion, ni las cuentas. Nada pide ni guarda
  contraseñas o llaves; Drive y GitHub usan la sesión de cada persona.
- **Nunca copia, mueve ni sube nada a la carpeta que publica sola**, ni como prueba ni como respaldo.
- Si un pedido del equipo choca con una regla, se dice en una línea y se ofrece la alternativa que sí cumple.

## Scripts

Node 20 o más nuevo y ffmpeg/ffprobe. Sin dependencias de npm, sin bash ni Python: corren igual en Mac y en Windows.
Todos aceptan `--ayuda`.

| Script | Qué hace | Códigos de salida |
|---|---|---|
| `scripts/revisar-entorno.mjs` | Semáforo: Node, ffmpeg (libx264, ebur128), fuentes, kit privado, materiales, `equipo.json`, Claude Code | 0 verde · 3 con pendientes · 1 falla · 2 `equipo.json` mal |
| `scripts/auditar-export.mjs` | Auditoría técnica de una exportación; `--formato vertical` para reels | 0 pasa · 1 no pasa · 2 uso o archivo inválido · 4 falta ffmpeg |
| `scripts/hoja-cuadros.mjs` | Un cuadro cada N s en mosaicos de un minuto + `index.html` | 0 · 2 · 4 |
| `scripts/veredicto.mjs` | `checklist`, `emitir`, `aprobar`, `comprobar` | 0 lista o aprobada · 1 no pasa · 2 uso · 6 comprobar rechaza |
| `instalador/instalar.mjs` | Instalación completa (`--revisar` solo informa) | 0 listo · 3 pendientes · 1 falla · 2 uso · 4 la máquina no cumple |

Pruebas: `node --test` desde la carpeta de la skill (genera un video de prueba con ffmpeg).

## Mapa de references

| Archivo | Cuándo leerlo |
|---|---|
| `references/REGLAS-EDITOR.md` | Siempre antes de corregir y antes del veredicto: reglas con medidas y el checklist |
| `references/EDITABLE.md` | Al abrir un proyecto y antes de cualquier corrección |
| `references/ESTILOS.md` | Al elegir o aplicar una plantilla de estilo |
| `references/SONIDO.md` | Al tocar voz, música o efectos, y antes de exportar |
| `references/REELS.md` | Al armar los reels del video |
| `references/MINIATURAS.md` | Al diseñar o revisar una miniatura |
| `references/PUBLICAR.md` | Antes de subir a YouTube y al preparar el lanzamiento |
| `GUIA.md` | Cuando una persona pregunta cómo hacer algo paso a paso |

## Al terminar un video

Reporta en pocas líneas: archivo y sha256 (los primeros 12 caracteres), resultado de la auditoría, qué quedó en
AVISO y por qué se aceptó, correcciones hechas, y qué falta (visto bueno, reels, miniatura, publicación). Si algo de
esta skill no alcanzó o una regla estorbó sin razón, anótalo para la coordinación: así se mejora el kit para todos.

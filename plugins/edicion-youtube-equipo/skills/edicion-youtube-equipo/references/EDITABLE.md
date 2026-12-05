# El proyecto editable · qué trae, cómo se abre y cómo se corrige

El editable es el video armado de punta a punta, pero **desarmado en piezas** para que cualquiera del equipo lo ajuste
en Premiere sin pedir otro render: la cámara como clip nativo, cada elemento animado como su propio archivo con
transparencia, cada efecto de sonido como su propio clip. **El LEEME de cada editable manda** sobre esta guía: trae el
mapa de pistas, la tabla de elementos y el comando para rehacer un elemento.

## 1. Dos tipos de editable

| Tipo | Para qué | Qué trae |
|---|---|---|
| **De plantilla de estilo** (muestra corta) | Conocer una piel nueva y usar sus piezas | `<id>-premiere.xml`, `<id>-muestra.mp4` (la versión terminada para comparar), un `.mov` o `.png` por elemento, las cámaras, `voz.wav`, un `.wav` por efecto, `fuentes/`, `plan.json` y `LEEME.md` |
| **De un video completo** | Terminar y exportar el video | Las mismas piezas, en carpetas numeradas (§2) |

En los dos, el formato es el mismo: un **XML de Final Cut 7** (Premiere lo importa sin plugins, en Mac y en Windows),
la cámara con efectos nativos, una capa **ProRes 4444 con transparencia por elemento**, cada efecto de sonido como clip
propio, las fuentes y el LEEME.

## 2. Carpeta de un video completo

| Carpeta | Qué lleva |
|---|---|
| `00-LEEME` | Cómo abrir, mapa de pistas, tabla de elementos, qué no se toca, cómo exportar, a quién preguntar |
| `01-premiere/` | `<slug>.xml` (y el `.prproj` si ya se guardó) |
| `02-after-effects/` | Composiciones de títulos y tarjetas, y `mogrt/` con un MOGRT por tipo de animación (`tarjeta-capitulo.mogrt`, `contador.mogrt`…) |
| `03-capas/` | Un `.mov` ProRes 4444 con transparencia por elemento, nombrado por su lugar (`b07-0412-bandeja.mov`) |
| `04-medios-ligeros/` | Un proxy por original: mismo nombre + `_Proxy`, misma relación de aspecto y mismos canales de audio |
| `05-originales/` | Cámaras y voz recortadas a lo usado, con 3 s de cola, sin recomprimir |
| `06-audio/` | Voz limpia, música con su licencia, efectos |
| `07-graficos/` | Íconos sueltos (SVG o PNG con transparencia), logos reales, capturas, fotos reveladas, `fuentes/` |
| `08-referencia/` | Máster de referencia (H.264), guion, bocetaje, SRT, miniatura |
| `09-preajustes/` | Preajustes de efectos y transiciones de la marca (`.prfpset`) |

Un editable completo pesa 20–25 GB: se baja con Google Drive para escritorio y buen internet, a
`EdicionYouTube/proyectos/<slug>/`, **completo y sin renombrar nada adentro**.

## 3. Mapa de pistas (el habitual)

| Pista | Qué va | Cómo se modifica |
|---|---|---|
| V1 | Fondos y lo que va **debajo** de la cámara | Reemplazar material, Movimiento |
| V2 | La cámara. Cada corte es un clip con **Movimiento** (escala y posición) y **Recortar** | Controles de efectos (Effect Controls) |
| V3 en adelante | Un clip por elemento animado (`.mov` ProRes 4444 con transparencia) o un MOGRT | Moverlo, recortarlo, apagarlo, cambiar su duración; el texto, en Gráficos esenciales (Essential Graphics) si es MOGRT |
| Capa de ajuste (si viene) | El color de cada cámara con Lumetri | Panel Color de Lumetri (Lumetri Color) |
| La más alta | `REFERENCIA · no exportar`, apagada | Solo para comparar; nunca se exporta encendida |
| A1 | Voz | **No se toca** (regla 1) |
| A2 | Música | Volumen con Niveles de audio (Audio Levels) y fotogramas clave |
| A3 en adelante | Cada efecto de sonido como clip propio con su nivel | Moverlo a otro silencio, cambiarlo, quitarlo |

Las transiciones entre cortes de cámara son **nativas** (Disolución cruzada / Cross Dissolve, Inmersión en color /
Dip to Color): se ven como un rectángulo sobre el corte. Los **marcadores** de la secuencia dicen qué elemento entra
y por qué, dónde empieza cada capítulo y dónde se paga cada promesa del título.

## 4. Abrir y comprobar (antes de tocar nada)

1. Instalar las fuentes de `fuentes/` (o `07-graficos/fuentes/`) **antes** de abrir Premiere. Si el instalador del kit
   ya corrió, las de la marca ya están.
2. Premiere → Archivo → Importar (File → Import) → el `.xml`. Si pide medios: «Vincular» (Link Media) y se apunta a
   cualquier archivo de la carpeta; Premiere encuentra los demás.
3. Proxies (si los hay): seleccionar los originales en el panel Proyecto → clic derecho → Proxy → Adjuntar proxies
   (Attach Proxies) → carpeta `04-medios-ligeros/`. Se edita con el botón «Alternar proxies» (Toggle Proxies)
   encendido; al exportar, Premiere usa los originales.
4. Comprobar:
   - **0 medios fuera de línea:** en el panel Proyecto ningún archivo con el ícono de fuera de línea; si hay, clic
     derecho → Vincular medios (Link Media).
   - **0 fuentes faltantes:** si aparece «Resolver fuentes» (Resolve Fonts), falta instalar alguna: no se sustituye por
     otra.
   - **La secuencia dura lo mismo que la referencia** (`08-referencia/` o `<id>-muestra.mp4`).
5. Comparar contra la referencia: se pone la referencia en la pista más alta, Opacidad → Modo de fusión
   **Diferencia** (Blend Mode: Difference). Donde todo queda negro, el editable coincide. Luego se **apaga** esa pista.
6. Guardar el proyecto como `<slug>-equipo.prproj` dentro de la misma carpeta.

## 5. Correcciones puntuales (recetas)

Antes de corregir, **bloquear A1 y V2** (el candado de la pista): así ninguna edición mueve la voz ni la cámara.

| Corrección | Cómo |
|---|---|
| Mover, escalar o rotar un elemento | Seleccionar el clip → Controles de efectos → Movimiento (Motion): Posición, Escala, Rotación. Si tiene fotogramas clave, mover el valor en cada uno |
| Recortar un elemento | Efectos → Transformar → Recortar (Crop) sobre el clip; los bordes en porcentaje |
| Apagar un elemento | Clic derecho en el clip → Habilitar (Enable) para quitarle la marca; no se borra, por si se quiere volver |
| Cambiar cuándo entra | Arrastrar el clip en su pista (con A1 bloqueada). Entra en la palabra que lo nombra: mira el marcador |
| Cambiar cuánto dura | Arrastrar el borde del clip con la herramienta de selección. **Nunca** edición de rizo (Ripple) en una secuencia con la voz desbloqueada: corre todo lo que sigue |
| Cambiar una transición | Panel Efectos → Transiciones de video → arrastrar otra sobre el rectángulo del corte; duración arrastrando su borde |
| Cambiar un ícono o una imagen en todas sus apariciones | Panel Proyecto → clic derecho en el archivo → Reemplazar material de archivo (Replace Footage) |
| Cambiar el texto o el color de un MOGRT | Seleccionar el clip → Gráficos esenciales (Essential Graphics) → pestaña Editar |
| Cambiar el color de una cámara | Capa de ajuste → Color de Lumetri; las dos cámaras a ±5 % de luz entre sí |
| Mover, cambiar o quitar un efecto de sonido | Su clip en A3+; otro silencio de la voz (mira la forma de onda de A1); reemplazos en `EdicionYouTube/materiales/sfx/` (SONIDO.md §4) |

Cada corrección se anota en `proyectos/<slug>/CORRECCIONES.md`:

```text
03:12 · el título «Paso 2» tapaba la barbilla · se movió 140 px a la derecha (Movimiento → Posición)
07:45 · whoosh encima de «entonces» · se movió al silencio de 07:46.2
```

## 6. Cambiar el TEXTO de un elemento animado (.mov)

Un `.mov` con transparencia ya trae el texto dibujado: no se escribe encima. Hay tres caminos, en este orden:

1. **Pedir el re-render de ese elemento** a quien mantiene la plantilla. El mensaje lleva: proyecto, id del elemento
   (columna «Archivo» de la tabla del LEEME, por ejemplo `02-titulo`), el texto nuevo **exacto** y el `mm:ss`. Llega un
   `.mov` nuevo con el mismo nombre → panel Proyecto → clic derecho → Reemplazar material de archivo (Replace
   Footage). Cambia todas sus apariciones sin mover nada.
2. **Rehacerlo tú**, si tienes la plantilla privada instalada con Node (`instalar.mjs --con-remotion`): el LEEME del
   editable trae el comando exacto para re-renderizar un solo elemento. Después, igual que el paso 1.
3. **Cambiarlo por un rótulo nativo o un MOGRT** de la marca, solo si es un texto simple y con la letra y los colores de
   la plantilla (los de `equipo.json` y del LEEME). Se apaga el `.mov` original, no se borra.

Nunca: tapar el texto viejo con una caja, difuminarlo ni escalar el `.mov` para «que quepa» otro texto.

## 7. Antes de exportar

- La pista `REFERENCIA · no exportar` apagada.
- 0 medios fuera de línea y 0 fuentes faltantes (otra vez: un archivo movido en Drive se desvincula).
- En los ajustes de exportación, «Usar proxies» (Use Proxies) **apagado**.
- La duración de la secuencia igual a la de la referencia, salvo que la coordinación haya pedido otra.
- `CORRECCIONES.md` al día.

Después: exportar (GUIA.md §4) y auditar (SKILL.md, paso 6).

# Guía del equipo de edición

Para editores, coordinación y community manager. Si algo de aquí no te funciona, no improvises: escribe qué pasó (con
una captura) a la coordinación. Si tienes Claude Code, también puedes pedirle «ayúdame con el paso N de la guía».

## 0. Qué necesitas

| Qué | Para qué | De dónde sale |
|---|---|---|
| Una Mac (macOS 13 o más nuevo) o una PC con Windows 10 22H2 u 11 de 64 bits | Editar | La tuya |
| 30 GB libres o más | Un proyecto editable pesa 20–25 GB | Libera espacio antes |
| Premiere Pro y After Effects | Editar | Tu cuenta de Adobe |
| Google Drive para escritorio con la cuenta del equipo | Recibir los proyectos y los materiales | drive.google.com/download |
| Una cuenta de GitHub con la invitación al repositorio privado aceptada | Bajar las plantillas | La coordinación te invita |
| `equipo.json` | Los datos de la marca y del equipo | Te lo manda la coordinación por mensaje. **No lo compartas** |
| Claude Code (recomendado) | Que Claude te guíe y corra las auditorías | claude.com/claude-code |

Nadie te va a pedir contraseñas ni llaves por mensaje. Drive y GitHub usan tu propia sesión.

## 1. Instalar el kit (una vez por computadora)

El instalador revisa tu computadora, instala lo que falta (Node, ffmpeg, git y GitHub CLI), crea tu carpeta de
trabajo, baja las plantillas, instala las fuentes, prepara los efectos de sonido y comprueba los materiales. Se puede
correr las veces que quieras: lo que ya está, no lo toca.

1. Baja el ZIP de la skill `edicion-youtube-equipo` (te lo pasa la coordinación) y descomprímelo en Descargas.
2. Guarda `equipo.json` en Descargas.
3. Corre el instalador:

**Mac** — abre Terminal (Cmd + espacio, escribe «Terminal») y pega:

```bash
bash ~/Downloads/edicion-youtube-equipo/instalador/instalar.sh --equipo ~/Downloads/equipo.json
```

**Windows** — abre PowerShell (botón Inicio, escribe «PowerShell») y pega:

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\Downloads\edicion-youtube-equipo\instalador\instalar.ps1" --equipo "$env:USERPROFILE\Downloads\equipo.json"
```

4. Si te pide iniciar sesión en GitHub, se abre el navegador: entra con **tu** cuenta y autoriza. Si Windows te
   pregunta si permites que winget instale algo, di que sí.
5. Al final verás un resumen: **verde** (todo listo), **amarillo** (listo con pendientes que no bloquean) o **rojo**
   (algo falta: dice cómo arreglarlo). El resumen queda en `EdicionYouTube/MI-INSTALACION.md`.

Solo quieres saber qué falta, sin instalar nada: agrega `--revisar` al final del comando.

**Opciones útiles:** `--drive-ruta "<carpeta de Drive>"` si tu Drive está en otro lugar · `--zip "<archivo.zip>"` si
bajaste los materiales como ZIP en vez de usar Drive para escritorio · `--con-remotion` si vas a re-renderizar
elementos tú mismo (pesa más).

**Tu carpeta de trabajo** queda en `EdicionYouTube` dentro de tu usuario (fuera de iCloud y de OneDrive, que se llevan
mal con proyectos pesados):

```text
EdicionYouTube/
  equipo.json         ← los datos de la marca (no lo compartas)
  proyectos/<slug>/   ← cada editable que recibes
  exportaciones/      ← lo que exportas
  materiales/         ← efectos de sonido, fuentes, preajustes y MOGRT
  herramientas/       ← los scripts de auditoría
  kit-privado/        ← las plantillas (repositorio privado)
  MI-INSTALACION.md   ← el resumen de tu instalación
```

Para que Claude Code conozca esta skill, en Claude Code escribe:

```text
/plugin marketplace add m4nueldeleon/skills
/plugin install edicion-youtube-equipo@manuel-de-leon
```

## 2. Recibir y abrir un editable

1. La coordinación te avisa que hay un proyecto nuevo en la carpeta compartida. Cópialo **completo** a
   `EdicionYouTube/proyectos/<slug>/`. No separes ni renombres nada de adentro.
2. Lee su `LEEME`. Ahí está qué es cada pista y qué no se toca.
3. Instala las fuentes de su carpeta `fuentes/` (doble clic → Instalar) si trae alguna nueva.
4. Abre Premiere → Archivo → Importar (File → Import) → el archivo `.xml`.
5. Si Premiere pide medios: «Vincular» (Link Media) y elige cualquier archivo de la carpeta del proyecto.
6. Revisa: ningún medio fuera de línea, ninguna fuente faltante, y que la secuencia dure lo mismo que el video de
   referencia.
7. Guarda como `<slug>-equipo.prproj` en la misma carpeta.

Detalle y mapa de pistas: `references/EDITABLE.md`.

## 3. Corregir

Antes de empezar, **pon candado a las pistas A1 (voz) y V2 (cámara)**: haz clic en el candado al inicio de la pista.

| Te piden… | Haz esto |
|---|---|
| «Mueve ese título» | Selecciona el clip → Controles de efectos (Effect Controls) → Movimiento (Motion) → Posición |
| «Más chico / más grande» | Movimiento → Escala |
| «Recórtalo» | Efectos → Transformar → Recortar (Crop) |
| «Quítalo» | Clic derecho en el clip → Habilitar (Enable) para apagarlo. No lo borres |
| «Que entre antes / después» | Arrastra el clip en su pista. Debe entrar en la palabra que lo nombra |
| «Que dure más / menos» | Arrastra el borde del clip. Nunca uses la edición de rizo (Ripple) |
| «Cambia la transición» | Panel Efectos → Transiciones de video → arrastra otra sobre el corte |
| «Cambia este ícono en todo el video» | Panel Proyecto → clic derecho en el archivo → Reemplazar material de archivo (Replace Footage) |
| «Cambia el texto de esta animación» | Si es MOGRT: Gráficos esenciales (Essential Graphics). Si es un `.mov`: pide el re-render de ese elemento (su id está en la tabla del LEEME) o sigue `references/EDITABLE.md` §6 |
| «Ese efecto de sonido tapa una palabra» | Mueve su clip (pistas A3+) a donde la onda de la voz esté plana |
| «Cambia el efecto de sonido» | Arrastra otro desde `EdicionYouTube/materiales/sfx/` y ponle su nivel (`references/SONIDO.md` §4) |

Anota cada corrección en `proyectos/<slug>/CORRECCIONES.md`: `mm:ss · qué se veía u oía · qué cambiaste`.

**Lo que NO se hace sin avisar:** mover un corte de la voz, cambiar el orden de los capítulos, recortar el video.

## 4. Exportar

En Premiere: Archivo → Exportar → Medios (File → Export → Media), o la pestaña Exportar (Export).

| Ajuste | Valor |
|---|---|
| Formato | H.264 |
| Tamaño | 1920×1080 (reels: 1080×1920) |
| Cuadros por segundo | Los de la secuencia |
| Codificación de velocidad de bits (Bitrate Encoding) | VBR, 2 pasadas |
| Velocidad de bits objetivo / máxima | 14 Mbps / 16 Mbps |
| Perfil | Alto (High) |
| Audio | AAC, 320 kbps, 48 kHz, estéreo |
| Efectos → Normalización de sonoridad (Loudness Normalization) | ITU BS.1770-3 · −14 LUFS · tolerancia 0.5 · pico verdadero máximo −2.0 dBTP |
| Usar proxies (Use Proxies) | Apagado |
| Nombre | `<slug>-v1.mp4` (la siguiente exportación, `-v2`, y así) |
| Dónde | `EdicionYouTube/exportaciones/` |

## 5. Auditar (antes de mandar nada)

Abre Terminal (Mac) o PowerShell (Windows), entra a tu carpeta de trabajo y corre, en orden:

```bash
cd ~/EdicionYouTube
node herramientas/scripts/auditar-export.mjs exportaciones/<slug>-v1.mp4 --referencia proyectos/<slug>/08-referencia/<slug>.mp4
node herramientas/scripts/hoja-cuadros.mjs exportaciones/<slug>-v1.mp4
```

(En Windows, `cd $env:USERPROFILE\EdicionYouTube` y las mismas líneas.)

- **La auditoría** dice PASA o NO PASA, y cada problema con su minuto y segundo. Lo que sale en **FALLA** se arregla
  y se vuelve a exportar. Lo que sale en **AVISO** se revisa a ojo (por ejemplo, una lámina quieta puede estar bien).
- **La hoja de cuadros** abre un `index.html` con un cuadro por segundo. Revísala minuto por minuto (o pídele a Claude
  que la revise): texto chico, algo sobre la cara, cajas vacías, cosas fuera de lugar.
- **La hoja de oído** la haces tú: con audífonos, oye cada pegue que tocaste y, completos, el inicio, una demostración
  y el cierre. Busca palabras cortadas («mochas») y huecos.

## 6. Veredicto, visto bueno y entrega

```bash
node herramientas/scripts/veredicto.mjs checklist exportaciones/<slug>-v1.mp4
```

Eso crea `<slug>-v1.mp4.checklist.md`. Ábrelo y marca con `[x]` cada casilla que comprobaste **en este archivo**.
Después:

```bash
node herramientas/scripts/veredicto.mjs emitir exportaciones/<slug>-v1.mp4
```

- Si dice **LISTA PARA VISTO BUENO**: manda el archivo y su `.veredicto.json` a quien revisa.
- Si dice **NO PASA**: dice por qué. Arregla y exporta `-v2`. Si no se va a arreglar hoy, agrega `--marcar-no-pasa`
  para que el archivo se renombre `NO-PASA-…` y nadie lo suba por error.

Cuando quien revisa aprueba (con sus palabras), se anota:

```bash
node herramientas/scripts/veredicto.mjs aprobar exportaciones/<slug>-v1.mp4 --por "revisión" --cita "lo que dijo"
```

Antes de copiar el archivo a cualquier carpeta compartida:

```bash
node herramientas/scripts/veredicto.mjs comprobar exportaciones/<slug>-v1.mp4 --destino "<carpeta a la que lo vas a copiar>"
```

Antes de subirlo a YouTube Studio, lo mismo con `--destino youtube`. Si sale en rojo, **no lo copies ni lo subas**. Nunca, por ningún motivo, a la carpeta que publica sola (su nombre está en
`equipo.json`): copiar ahí es publicarlo en todas las redes.

## 7. Si algo falla

| Pasa esto | Haz esto |
|---|---|
| «node no se reconoce» o «command not found: node» | Cierra la Terminal o PowerShell, ábrela de nuevo y repite. Si sigue, corre el instalador otra vez |
| «ffmpeg no está instalado» | Corre el instalador otra vez; en Mac sin Homebrew, el resumen dice cómo instalarlo |
| El instalador dice que no tienes acceso al repositorio privado | Acepta la invitación de GitHub (llega a tu correo) y vuelve a correrlo |
| Premiere dice «medios fuera de línea» | Clic derecho en el archivo → Vincular medios → elige el archivo en la carpeta del proyecto |
| Premiere dice «Resolver fuentes» | Falta instalar una fuente: está en la carpeta `fuentes/` del proyecto |
| La auditoría dice que el volumen está fuera de rango | Revisa la normalización de sonoridad al exportar (§4) y que no subiste el volumen de la música |
| La auditoría dice que la duración no coincide | Algo se recortó o se corrió: compara con la referencia (`references/EDITABLE.md` §4, paso 5) |
| Un archivo pesa muchísimo o va muy lento | Trabaja con los proxies (medios ligeros) y exporta desde los originales |
| El instalador pregunta si el repositorio privado es el correcto | Compara el nombre con el que te dijo la coordinación y responde «s». Si no coincide, responde «n» y avísale |
| Dejas de trabajar con el equipo o cambias de computadora | Corre `gh auth logout`: la sesión de GitHub que abrió el instalador da acceso a tus repositorios |

## 8. Lo que nunca se hace

- Subir o copiar algo a la carpeta que publica sola.
- Mandar un video que no pasó la auditoría.
- Usar una cara hecha con IA o una foto sin revelar.
- Compartir `equipo.json` o pegar contraseñas en un chat.
- Mover los cortes de la voz sin avisar.

# Sonido · voz, música, efectos y máster

**El orden de importancia no se negocia:** voz → silencio → música → efectos. Un efecto que compite con la voz sobra;
una música que tapa una sílaba es una FALLA.

## 1. Las cinco capas

| Capa | Qué es | Nivel (con la voz a −20 LUFS antes del máster) |
|---|---|---|
| 1 · Voz (A1) | Ya limpia y cortada en el editable | Constante. **No se toca** |
| 2 · Cama musical (A2) | Una pista por capítulo, sin letra, con licencia | 18 dB o más bajo la voz mientras habla; sube solo en silencios de 0.8 s o más |
| 3 · Transiciones | Succión → destello → impacto en los cambios de capítulo; whoosh en tarjetas | Succión −10, impacto −6, whoosh −16/−18 |
| 4 · Énfasis | Pop en píldoras, golpe grave en la palabra que golpea, tic en contadores, brillo en renglones, dinero en cifras | Tabla de §4 |
| 5 · Sonido de la pantalla | El audio real de lo que se ve (un anuncio, una app) | Al nivel de la voz si se escucha; si no, −20 o fuera |

## 2. Música

- **Siempre sin letra; una pista por capítulo**, 3–4 en todo el video, cambiando en los cambios de tema.
- **Bajo la voz:** 18 dB o más mientras se habla. En Premiere: Niveles de audio (Audio Levels) del clip de A2 con
  fotogramas clave, o Sonido esencial (Essential Sound) → Música → Atenuación (Ducking) contra la voz de A1 con
  «Sensibilidad» media. Comprobar a oído en 2–3 tramos.
- **Sube** solo en silencios de 0.8 s o más (con pausas cortas suena a bombeo), y **entra 5 cuadros antes** de que
  vuelva la cámara tras una tarjeta.
- **Antes de una revelación**, la música se corta 300–500 ms antes, hay silencio, y entra con el dato.
- **La del cierre termina con el video** (se coloca desde el final, sin lazo) y suena hasta el último cuadro de la
  pantalla final.
- **Carácter:** tráiler épico, cuerpo cálido, cierre emocionante. **Nunca triste.**
- **Licencia:** cada editor baja la música con su cuenta de la biblioteca que use el equipo y anota la licencia en
  `proyectos/<slug>/LICENCIAS.md` (pista, fuente, licencia, fecha). Las licencias de música gratuita suelen prohibir
  remezclas, TV y radio: se leen antes de usar.

## 3. Mapa por sección

| Sección | Música | Transiciones | Efectos por minuto |
|---|---|---|---|
| Gancho (3–5 s) | Sin cama; un golpe grave bajo el dato | Whoosh medio al tráiler | 1–2 |
| Tráiler | La más energética | Whoosh corto en cada escena, un destello al salir | 10–14 |
| Problema o historia | Cálida y baja | Destello de entrada | 3–4 |
| Método (cada parte) | Baja 0.35 s antes de cada tarjeta, vuelve 5 cuadros antes de la cámara | Succión → impacto en cada tarjeta | 4–5 |
| Demostración en pantalla | Más baja o fuera si suena la pantalla | Whoosh medio al pasar a tarjeta y al regresar | 3 |
| Revelación (lo que paga el título) | Se corta antes, silencio, entra con el dato | Destello + impacto + boom | 2–3 |
| Cierre | Pista de cierre hasta el final | Destello de entrada | 1–2 |
| Pantalla final | La del cierre, sin voz | Ninguna | 0 |

## 4. Efectos de sonido

**Dónde están:** el instalador los baja de Mixkit y los deja en `EdicionYouTube/materiales/sfx/<función>/`, ya
recortados, a 48 kHz y con su pico en −1 dBTP. La receta está en `instalador/sfx-mixkit.json` (el audio no viaja en
el repositorio: la licencia de Mixkit no permite redistribuirlo dentro de una herramienta o plantilla). Los del
editable de cada video vienen en sus pistas A3+.

| Función | Nivel vs. la voz | Cuándo |
|---|---|---|
| pop | −14 dB | Entra una píldora de texto o un ícono |
| golpe-palabra | −10 dB | Palabra que golpea, zoom de énfasis |
| tic-contador | −18 dB | Número que cuenta (nunca mientras se dice la cifra) |
| ding | −14 dB | Algo que se completa |
| brillo | −16 dB | Renglón de lista que aterriza |
| obturador | −10 dB | Destello blanco, foto con flash |
| whoosh-corto | −16 dB | Algo cruza rápido (≤ 300 ms) |
| whoosh-medio | −18 dB | Pantalla que crece o cámara que se encoge a tarjeta |
| succion | −10 dB | Sube y corta exacto en el corte |
| impacto-medio | −6 dB | Cambio de capítulo, revelación |
| boom-sub | −4 dB | Solo 4–6 en todo el video |
| riser | −8 dB (su final) | Tensión antes de una revelación |
| glitch | −14 dB | Entra una pantalla de app |
| teclado | −20 dB | Texto que se escribe en pantalla |
| notificacion | −12 dB | Mensaje que llega, app que se abre |
| dinero | −12 dB | Cifra de dinero que aterriza (máximo 3–4) |

**Reglas:**
- **Solo en silencios de la voz.** Se mira la forma de onda de A1: el efecto cae donde la onda está plana. Ninguno
  encima de una palabra.
- **Densidad:** 3–5 momentos por minuto en el cuerpo (efectos a menos de 0.6 s cuentan como uno), 10–14 en el minuto 1.
- **Si tiene que coincidir con la voz:** solo brillos (5–15 kHz) o graves (bajo 300 Hz). Las campanas de 2–5 kHz
  tapan las consonantes.
- **Un efecto sin algo que se mueva sobra.**
- **Rotar 3–4 variantes;** el mismo archivo nunca dos veces seguidas.
- **El efecto va amarrado al gráfico, no al corte.**
- El nivel se pone en el clip: Controles de efectos → Volumen → Nivel (Level), o Niveles de audio en la línea de tiempo.

## 5. Transiciones de sonido

| Unión | Receta |
|---|---|
| Gancho → tráiler | Whoosh medio en el corte |
| Cambio de capítulo | Música fuera 300–500 ms antes · succión que termina en el corte · destello blanco 2 cuadros · impacto en el corte · la voz siguiente arranca ≥ 0.12 s después (si no, solo destello) |
| Tarjeta de sección | Succión corta → impacto; tic si avanza una barra |
| Toma → pantalla y regreso | Whoosh medio de 0.4–0.6 s, en silencio de la voz |
| Escenas del tráiler | Whoosh corto ≤ 300 ms, rotando 3 variantes |

## 6. Máster y exportación

- **Meta:** −14 LUFS integrado (±0.5) y pico verdadero ≤ −1.5 dBTP **medido en el archivo exportado** (el códec AAC
  sube los picos).
- **En Premiere:** Exportar → Efectos → Normalización de sonoridad (Loudness Normalization): estándar ITU BS.1770-3,
  sonoridad objetivo −14 LUFS, tolerancia 0.5, pico verdadero máximo **−2.0 dBTP** (el margen es para el códec).
- **Nunca** subir el volumen general «a ojo» con un limitador agresivo ni con compresión del máster: la voz se oye
  bombear y satura al 80 % de volumen.
- **Siempre se mide después:** `node scripts/auditar-export.mjs <video>`. Si sale fuera de rango, se ajusta la mezcla
  (no la meta) y se vuelve a exportar.
- **Se oye** con audífonos y en la bocina del teléfono: inicio, una demostración y el cierre.

## 7. Errores que ya pasaron

| Error | Arreglo |
|---|---|
| Un efecto con un segundo golpe a 0.5–1.2 s que caía sobre la voz | Recortar la cola del clip con un fundido corto |
| Un efecto dentro de un clip más corto que él (se cortaba seco) | Alargar el clip o elegir una variante corta |
| Pista de música con 2–3 s de silencio al inicio | Recortar el inicio; medir el nivel en el tramo que suena |
| Cama de tecleo debajo de la voz | Quitarla: cuenta como efecto sobre la voz |
| Tics de contador mientras se dice la cifra | Un solo tic en la pausa |

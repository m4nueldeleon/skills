# Reels del video · 3 por video, cada uno sirve solo

De cada video largo salen **al menos 3 reels** verticales que lo anuncian. La coordinación elige los tramos al planear
el video; el editor los arma y el community manager los programa.

## 1. La regla de oro: cada reel sirve aunque nadie vea el largo

Un reel que solo promete («mira el video completo») no funciona. Cada uno lleva:

| Parte | Qué es | Ejemplo de forma |
|---|---|---|
| **Contexto** | Qué problema y para quién, en los primeros 1–3 s | «Si pasas media hora al día contestando lo mismo…» |
| **Contenido concreto** | Los pasos, el ejemplo, el prompt o las cifras, **con las pantallas reales** | La app abierta, el paso hecho, el resultado en pantalla |
| **Resultado** | Qué cambia al hacerlo | Lo que quedó resuelto, medido o mostrado |
| **CTA** | Al video completo | «El método completo está en YouTube» |

**Mejor 60–120 s con la historia completa** que una idea suelta de 15–40 s. Los teasers que solo prometen no van.

## 2. Formato

- **9:16, 1080×1920**, a los cuadros por segundo del original.
- **La cara y lo importante dentro de la zona segura** de las apps: libres 250 px arriba, 430 px abajo (ahí va el
  texto de la publicación) y 140 px a la derecha (los botones).
- **Subtítulos quemados sí** (en el video largo no: allá van como SRT). Grandes, de 2–5 palabras por línea, sin tapar
  la cara, con la letra de la plantilla.
- **Gancho en el primer segundo:** la frase o la acción más fuerte del tramo, nunca un saludo ni un logo.
- **El reencuadre** sigue la cara: si la persona se mueve, el recorte la acompaña con fotogramas clave de Posición.
- **Sonido:** las mismas reglas de SONIDO.md (efectos en silencios, música bajo la voz). Si la plataforma ofrece música
  en tendencia, la pone quien publica, no el editor.

## 3. Exportar y auditar

H.264, 1080×1920, VBR 2 pasadas a 10–16 Mbps, AAC 320 kbps 48 kHz, normalización a −14 LUFS con pico −2.0 dBTP.
Nombre: `<slug>-reel-N-vM.mp4`. Después:

```bash
node scripts/auditar-export.mjs exportaciones/<slug>-reel-1-v1.mp4 --formato vertical
node scripts/hoja-cuadros.mjs exportaciones/<slug>-reel-1-v1.mp4 --cada 0.5
```

La hoja de cuadros de un reel va a cada medio segundo: así se ve si un subtítulo tapa la cara o si el gancho tarda.

## 4. Calendario

| Reel | Sale | Para qué |
|---|---|---|
| 1 | La víspera del estreno | Calentar |
| 2 | El día del estreno, a la hora del video | Mandar tráfico |
| 3 | 2–3 días después | Segunda ola |

La fecha del estreno se lee en YouTube Studio, no en la memoria ni en un chat: si cambió, cambian los reels.

## 5. Herramientas

- En Premiere: una secuencia nueva de 1080×1920 por reel, con los clips copiados de la secuencia del video (así heredan
  los cortes de voz ya revisados).
- Si quieres un primer corte automático de un tramo grabado, la skill pública `editor-de-reels-con-ia` de este mismo
  repositorio lo hace con FFmpeg; luego se termina en Premiere con estas reglas.

---
name: editor-de-reels-con-ia
description: Edita grabaciones propias para Reels con FFmpeg, elige un inicio con evidencia de la transcripción y exporta subtítulos sincronizados, audio normalizado y formato vertical u horizontal.
---

# Editor de Reels con IA · Manuel de León

Ayuda a una persona sin experiencia técnica a convertir su grabación en un MP4 revisable. Empieza leyendo [README.md](README.md) para instalación, comandos y límites. Ejecuta los scripts desde la carpeta de esta skill.

## Flujo de edición

1. Localiza el archivo proporcionado, inspecciona video y audio, y comprueba Node.js, FFmpeg, ffprobe y las dependencias del paquete. El usuario debe trabajar en un asistente con ejecución local; descargar el ZIP en el teléfono no ejecuta el editor.
2. Obtén una transcripción con tiempos del original. Si tienes una herramienta de transcripción, úsala y adapta su resultado al formato de [examples/transcripcion.json](examples/transcripcion.json). Como alternativa, configura Whisper local siguiendo el README. Prioriza tiempos por palabra para subtítulos cortos. Revisa los nombres y cifras en el audio; no presentes una transcripción automática como verificada.
3. Propón hasta tres posibles inicios basados en frases que sí se dicen. Para cada uno registra la cita exacta, sus tiempos y el motivo: problema concreto, contraste, resultado demostrable o pregunta que el propio video responde. Elige el que sirva al objetivo del usuario. No inventes números ni prometas que será viral.
4. Si conviene reordenar o excluir repeticiones, crea un plan usando tiempos del original. El formato está en [examples/plan.json](examples/plan.json). El primer fragmento será el inicio. Evita volver a incluir el mismo gancho por accidente. Revisa con audio las tomas repetidas: la transcripción puede ocultarlas.
5. Ejecuta `scripts/editar.mjs` con transcripción y salida nueva. Por omisión usa vertical, fondo desenfocado y calidad estándar. Añade `--motion` si un acercamiento suave ayuda al contenido. Usa `--noise-reduction` solo para ruido constante; no prometas restaurar una grabación saturada.
6. Inspecciona el MP4 final y una muestra de sus subtítulos. Escucha los cortes y confirma rostro, encuadre, texto, duración y audio. Si tienes transcripción disponible, vuelve a transcribir los fragmentos donde eliminaste repeticiones. Entrega MP4, SRT e informe con cualquier limitación pendiente.

## Invariantes del motor

- Los silencios se detectan con `silencedetect` sobre audio real. Los tiempos de palabras se usan para subtítulos y decisiones editoriales; no sustituyen la medición de pausas.
- Los fragmentos se ajustan a fotogramas de 30 fps. Un mapa une tiempos originales y finales; subtítulos y otros eventos posteriores deben usar esa nueva línea temporal.
- Los cortes de audio llevan fades de 12 ms para reducir clics. Se normaliza a un objetivo de −16 LUFS con techo de pico verdadero de −1.5 dB; es un objetivo del filtro, no una medición garantizada de cada archivo exportado.
- Los subtítulos se dibujan como PNG transparente y una capa de video. No se requiere `libass`. El texto del JSON se trata como texto, nunca como comandos.
- El crudo no se sobrescribe. Todos los destinos deben ser nuevos. Si algo falla, informa el error y corrige la causa; no ocultes un paso fallido.

## Reglas de todo video (7-dic-2026)

- **Inicio que le habla a una industria.** De los tres inicios posibles, prefiere el que nombra primero a una industria (restauranteros, inmobiliarias, clínicas…), no a un nicho estrecho, y que en 3 s le dice a quien nunca ha visto a la persona qué gana si se queda.
- **Cierre completo.** El reel termina con la idea cerrada y la última palabra completa, con 0.18 s o más de aire. Nunca en «y», «de», «que» ni a media lista. El margen por omisión deja 0.12 s: si el final queda justo, usa `--padding 0.18`.
- **Sin pausas muertas.** Las pausas de más de 0.35 s entre frases se cortan: usa `--pause 0.35` (el valor por omisión, 0.55, deja pausas que se sienten lentas), salvo una pausa justificada que anotas en el informe. Ninguna palabra se recorta para pasar el umbral.
- **Sin textos chiquitos de relleno.** Ni sellos de fecha ni textos de adorno en las imágenes de apoyo. Todo texto agregado mide 36 px o más de alto en el lienzo de 1080.
- **Lo que se pone de ejemplo, se ve.** Orden para la imagen de apoyo: material real del negocio (la pantalla, el producto, sus fotos) → su banco de material → stock con licencia → generada con IA. Si el ejemplo es una marca, se ve su logo real o una captura real, nunca un ícono genérico ni un emoji.
- **Nombres corregidos.** Verifica cada nombre de producto o marca en su fuente oficial; si se dijo mal, el subtítulo lo escribe bien y la palabra mocha se corta. Escucha cada corte que cae junto a un nombre propio (±1 s).
- **Stock premium, a mano.** Si la persona tiene suscripción de stock premium (Envato u otra), busca ahí primero (su buscador o su MCP) y que ella **descargue a mano**: sus términos prohíben descargar con bots o scripts. Entrégale la lista: título, enlace y para qué segundo.

## Imágenes y acabado opcional

Para imágenes de apoyo, parte de una imagen del usuario o genera una con la herramienta disponible y sus propios créditos. Usa una escena que explique lo que está diciendo y registra en qué segundo debe aparecer. El script `scripts/broll.mjs` inserta PNG/JPEG/WebP sobre el crudo, conserva el audio y no cambia su duración. Edita después para colocar subtítulos encima.

El desenfoque disponible es del fondo al adaptar el formato. El zoom es un acercamiento suave; no hay seguimiento automático del rostro, enfoque óptico, eliminación semántica de muletillas ni generación de imágenes incorporada en los scripts. Si el usuario pide esas funciones, explica qué herramienta o trabajo adicional haría falta y usa solo los accesos que tenga disponibles.

## Entrega

Ofrece un resumen sencillo: duración anterior y final, cambios que se hicieron, nombre de los archivos y qué revisar. La edición usa material y cuentas del usuario. Esta skill no publica videos ni manda mensajes por sí sola.

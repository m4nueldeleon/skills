# Publicar y lanzar · checklist del equipo

Publicar es de **una sola persona**: la de `equipo.json → roles.publica`. Se hace a mano en YouTube Studio. Nada de
esto se hace por scripts ni con llaves de API.

## 0. Antes de abrir Studio

- [ ] `node scripts/veredicto.mjs comprobar <video> --destino youtube` sale con 0: el archivo es el que pasó la auditoría y el que
      aprobó quien revisa (mismo sha256).
- [ ] La miniatura elegida y sus 3 variantes, el SRT y el texto de empaque (abajo) están en la carpeta del proyecto.
- [ ] El archivo **nunca** pasó por la carpeta que publica sola (`equipo.json → drive.carpeta_autopublicacion`). Si
      algo cayó ahí por error: se borra de inmediato y se avisa a la coordinación (si una red ya lo tomó, hay que
      quitarlo en cada red).

## 1. Título

- **La palabra que se busca va primero.** Nombrar la herramienta o el tema concreto.
- **≤ 60 caracteres; lo importante en los primeros 40–50** (es lo que se ve en el celular).
- Sin emojis ni palabras completas en MAYÚSCULAS.
- Cada palabra del título se paga dentro del video, la principal antes del 1:00.
- «Dame N minutos: …» solo si N coincide con la duración final.
- Cifras solo si están aprobadas y se pagan cerca del inicio.

## 2. Descripción

1. **Primer renglón ≤ 150 caracteres:** el gancho con las palabras que se buscan (es lo que se ve antes de «Más»).
2. El problema en un párrafo.
3. El método y la demostración, con las palabras que se buscan.
4. Capítulos (§3).
5. El entregable para copiar, renglón por renglón igual al de la pantalla (si lo hay).
6. Fuentes con enlace.
7. Redes de la marca (de `equipo.json → marca`).

Enlaces de negocio solo si la coordinación los da, con sus UTM. Hashtags opcionales, al final, máximo 3. Nada de
«¡Hola a todos!». Solo cifras aprobadas: nunca cifras internas.

## 3. Capítulos

- Salen del **archivo final** (no de un borrador): el primero en **0:00**, **3 o más**, todos de **10 s o más**.
- Nombres con curiosidad y con las palabras que se buscan.
- Si el video se re-exportó, los capítulos se vuelven a revisar.

## 4. Lo demás en Studio

| Campo | Qué va |
|---|---|
| Miniatura | La elegida. Si el canal tiene «Probar y comparar» (Test & Compare): las 3 variantes, con el título fijo; gana el tiempo de visualización, no el clic. No se cambia nada a mitad de la prueba |
| Subtítulos | El `.srt` del archivo final: Subir archivo → Con sincronización. Los automáticos escriben mal los nombres |
| Comentario fijado | Una pregunta ligada al contenido que se conteste con algo concreto, no con un número. Nunca «¿qué opinas?» |
| Etiquetas | Hasta 500 caracteres, con las formas mal escritas del tema |
| Contenido alterado o sintético | «Sí» si hay contenido generado que **parece real** (una toma que parece filmada, una persona que parece real). Lo decide quien revisa. Nunca se rotula en pantalla |
| Pantalla final | Los últimos 5–20 s: dos «Video» sobre los recuadros vacíos y «Suscribirse» sobre el botón, al segundo medido en el archivo final |
| Categoría y tipo | Los que diga la coordinación (para tutoriales: Educación) |
| Fecha y hora | La que diga la coordinación; antes de programar, ver en Studio que no haya otro video largo el mismo día |

## 5. Kit de lanzamiento (a la hora del estreno)

El video no se programa hasta que estas piezas estén hechas y vistas por quien revisa:

| Pieza | Sale | Quién |
|---|---|---|
| Historia «Hoy a las HH:MM» (opcional) | La mañana del estreno | Community |
| Historia «Ya está en YouTube» | A la hora exacta, **nunca antes** de que el video sea público | Community |
| Carrusel temático que lleva al video | A la hora exacta | Community |
| La respuesta automática o el enlace del video en los mensajes (si el equipo usa una) | Lista desde la víspera; el enlace se cambia al del video cuando ya tiene id | Quien tenga acceso a esa herramienta |
| 3 reels (REELS.md §4) | Víspera, estreno y +2–3 días | Community |

Las piezas se revisan **en el celular** antes de programarlas. Si una versión cambia después de mandarla, se avisa «las
anteriores ya no van» antes de mandar las nuevas.

## 6. A los 7 días

La coordinación lee en Studio y anota en la ficha del video: CTR de impresiones, retención a los 30 s, porcentaje
promedio visto, duración media y fuente de tráfico principal. Eso decide qué plantilla, qué título y qué miniatura se
repiten.

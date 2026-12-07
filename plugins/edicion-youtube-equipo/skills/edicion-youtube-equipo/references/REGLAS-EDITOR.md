# Reglas del editor · con medidas y su porqué

Las reglas que aplican a quien termina el video en Premiere y After Effects. Cada una salió de un error real que costó
al menos una ronda de correcciones. Si una indicación de quien revisa (`equipo.json → roles.revisores`) choca con una
regla, manda la indicación, pero se anota en `CORRECCIONES.md` quién la dio y cuándo.

Cómo leer las tablas: **Regla** es lo que se cumple; **Medida** es cómo se comprueba; **Por qué** es el error que la
originó. Las casillas de §5 son las que pide `veredicto.mjs`.

## 1. Corte, orden y duración

| Regla | Medida | Por qué |
|---|---|---|
| **Los cortes de voz no se mueven sin avisar** | Ningún clip de A1 cambia de lugar ni de borde | Se cortaron en el valle de la onda y se oyeron uno por uno; un borde movido 2 cuadros muerde una sílaba |
| **El orden de los capítulos y lo que paga el título no cambian** | Los marcadores de capítulo quedan en su lugar | La promesa del título se paga en un segundo concreto; moverla rompe la retención |
| **El largo se queda en lo aprobado** | `auditar-export.mjs --referencia` sin FALLA de duración | Un video de una hora de clase sale en 18–22 min; recortarlo para «agilizar» se sintió corto y costó 3 rondas |
| **Ninguna palabra mocha ni hueco** | Hoja de oído: cada pegue tocado se oye de los dos lados con audífonos | Seis vetos de un borrador fueron pegues que «medían bien» y sonaban mal |
| **Aire entre frases** | 0.12 s antes de la primera palabra y 0.18 s después de la última; mínimo 0.25 s entre frases y 0.35 s tras una pregunta; pausas de más de 0.35 s quedan en 0.30 s, salvo una justificada y anotada (7-dic-2026) | Quitar todo el aire pegó las frases; dejarlo todo se oía «como que lee y luego habla» |
| **Cada pegue se lee de los dos lados** | Al tocar un borde, se oye «… palabra | palabra …» completo | «…su teléfono para │ para ver si…» no lo marcó ninguna transcripción |

## 2. Imagen

| Regla | Medida | Por qué |
|---|---|---|
| **Cámara desde el original, tope de 1.4×** | Escala ≤ 140 % en Movimiento, con los originales vinculados (no los proxies) al exportar | A 1.58× desde un proxy la cara se veía cerosa |
| **Cada corte cambia la escala al menos 10 %** | Si cambia menos, se lleva a ×1.15 (o ÷1.15 si pasaría el tope); con texto junto a la persona, fijo en 100 % | Un cambio de ×1.05 se lee como tirón |
| **Zoom de énfasis sin rebote** | +15–25 % en 13 cuadros (0.4–0.5 s), cara fija, se queda hasta el corte; 3–5 por minuto | Ningún referente rebota; el rebote se ve barato |
| **Ninguna pantalla estirada más de 1.1×** | Escala de capturas y grabaciones de pantalla ≤ 110 % | Una pantalla estirada 1.3–1.7× se veía borrosa |
| **70 % imagen, 30 % texto como máximo** | En la hoja de cuadros, a lo más 3 de cada 10 cuadros con texto dominante (45 % en el minuto 1) | La zona de láminas de puro texto era la de más abandono |
| **Lo que se lee, ≥ 52 px; nada borroso** | En la hoja de cuadros (cuadros de 320 px de ancho), el texto que se lee se entiende sin acercar | El panel midió 15–33 px en muchos sitios |
| **Fuentes y créditos al pie ≥ 28 px, en una línea** | Igual | A 15 px no se leen en el celular |
| **Lo privado se recrea o se anima, no se difumina** | Ningún desenfoque como estado (solo dentro de una entrada animada de 6–12 cuadros) | «Nada borroso» |
| **Zona segura** | Nada a menos de 96 px de los lados ni de 54 px arriba y abajo | Textos cortados en la orilla |
| **Nada encima de la cara** | Texto a ≥ 80 px de la cara y las manos, con el zoom puesto | Texto pegado al pómulo en seis sitios |
| **Un elemento nunca cambia de lado en un corte** | El lado libre se respeta en toda la secuencia | Una tarjeta brincaba de derecha a izquierda |
| **Ninguna caja se ve vacía, ni un cuadro** | En la línea de tiempo, el texto entra con su caja; revisar cuadro a cuadro las entradas | Cajas vacías 1–5 cuadros se notan |
| **Ningún fundido cruzado entre dos textos ni sobre la cara** | La toma que sale se va en la primera mitad; la que entra llega en la segunda | Se lee doble |
| **Ningún texto se sale ni se desfasa de su caja** | Revisión en la hoja de cuadros | Textos que se salían del recuadro |
| **Cuando se lee algo que está en pantalla, sale la cámara y entra ese texto** | Revisión contra la voz | «Que no se vea cuando estoy leyendo» |
| **Todo ejemplo que se nombra se VE, y es el real** | Ese anuncio, esa página, esa app: nunca un dibujo genérico | Tarjetas vacías y dibujos de relleno |
| **Logos reales; nunca el rótulo «Imagen generada con IA»** | El aviso va en la casilla de contenido alterado de YouTube (PUBLICAR.md) | Corrección del dueño de la marca |
| **Fotos de personas: reales, aprobadas y reveladas** | De la carpeta de materiales aprobados; nunca una cara generada | La cara hecha con IA «parece un primo» |
| **Las cámaras quedan a ±5 % de luz entre sí, piel natural** | Lumetri en la capa de ajuste; still de antes y después | Dos cámaras con luz distinta se notan en cada corte |
| **Cada animación entra en la palabra que la nombra y dura lo que se necesita** | Legible ≥ 2 s + 0.3 s por palabra (≥ 4 s si explica); si la voz no da el tiempo, una más simple o la toma | «O ponlas bien o no las pongas» |
| **Nada más de 6 s sin un cambio** | Un zoom, un resalte o un renglón que entra cuenta como cambio | Más de 8 s sin nada nuevo es fuga |
| **La persona a cuadro completo cada ≤ 20 s** | Revisión en la hoja de cuadros | Un bloque la dejó 79 s fuera de cuadro |
| **Marca: arroba, firma y letra** | La arroba visible y discreta; el color de firma (`equipo.json → marca.paleta`) al menos como un toque por escena; sin eyebrows (texto chiquito encima de un titular); sin Fraunces ni Playfair; colores del tema, nunca a mano | Variedad sí, perder la marca no |
| **El CTA de suscripción es la interfaz real del canal** | Con el avatar y el nombre reales | Uno inventado se ve falso |

## 3. Sonido

| Regla | Medida | Por qué |
|---|---|---|
| **Efectos solo en silencios de la voz** | 3–5 momentos por minuto en el cuerpo (efectos a menos de 0.6 s cuentan como uno), 10–14 en el minuto 1, cero encima de una palabra | La mitad de 255 efectos de un borrador pisaba palabras |
| **Rotar variantes** | El mismo archivo nunca dos veces seguidas | Los impactos repetidos se notan |
| **Música sin letra, 18 dB o más bajo la voz mientras habla** | Medido en el tramo con voz; sube solo en silencios de 0.8 s o más | «La música le gana a la voz» |
| **Música con carácter** | Tráiler épico, cierre emocionante, nunca triste; termina con el video, sin lazo | Un cierre triste apagó un video |
| **Máster a −14 LUFS con ganancia fija** | `auditar-export.mjs`: −14 ±0.5 LUFS y pico ≤ −1.5 dBTP en el archivo final | Con normalización dinámica el volumen bajaba tras cada golpe; con picos altos «se escucha saturado» al 80 % |

Más detalle (capas, niveles por efecto, transiciones de sonido): [SONIDO.md](SONIDO.md).

## 4. Entrega

| Regla | Medida | Por qué |
|---|---|---|
| **Lo que no pasa no se sube** | `veredicto.mjs` en NO PASA → `--marcar-no-pasa` | «Ni siquiera me lo subas» |
| **Nunca la carpeta que publica sola** | `veredicto.mjs comprobar --destino` se niega | Subir ahí es publicarlo en todas las redes |
| **El visto bueno vale para ESE archivo** | El sha256 del veredicto coincide con el del archivo | Un archivo re-exportado después del visto bueno no es el que se aprobó |
| **La pantalla final deja los recuadros vacíos** | Los últimos 5–20 s, con música hasta el último cuadro | Los videos se ponen en YouTube Studio |
| **Todo editable, nada horneado** | Íconos sueltos, MOGRT con controles, transiciones y efectos nativos | Para que cualquiera del equipo pueda cambiar una pieza sin otro render |
| **La pista de REFERENCIA nunca se exporta** | Apagada (ojo cerrado) en la pista más alta | Un render de referencia exportado encima tapa todo |

## 5. Checklist del veredicto

`node scripts/veredicto.mjs checklist <video>` crea `<video>.checklist.md` con estas casillas. Se marcan con `[x]`
solo cuando se comprobaron en ESTE archivo. Si una no aplica (por ejemplo, el video no tiene pantallas), se marca y se
escribe «no aplica» al final del renglón.

| Casilla | Qué se comprueba |
|---|---|
| `voz-intacta` | Los cortes de voz, el orden de los capítulos y lo que paga el título no se movieron, o el cambio se avisó y se aprobó |
| `duracion` | El largo es el aprobado (la auditoría no marca FALLA de duración) |
| `hoja-oido` | Una persona oyó con audífonos cada pegue tocado y el inicio, una demo y el cierre completos: sin palabra mocha ni hueco |
| `cierre-completo` | El video y cada reel terminan con la idea cerrada y la última palabra completa, con 0.18 s o más de aire |
| `sin-pausas-muertas` | Ninguna pausa de más de 0.35 s entre frases sin justificar; las que hay están anotadas y avisadas |
| `texto-legible` | Todo lo que se lee mide 52 px o más, nada está borroso y no hay textos chiquitos de relleno (sellos de fecha, subtítulos de adorno) |
| `zona-segura` | Nada fuera de la zona segura ni encima de la cara; ningún texto se sale de su caja |
| `sin-cajas-vacias` | Ninguna caja vacía ni un cuadro; ningún fundido cruzado entre dos textos |
| `escalas` | Cámara ≤ 1.4× desde el original; ninguna pantalla estirada más de 1.1× |
| `efectos-en-silencio` | Efectos solo en silencios, con la densidad de §3 y ninguno encima de una palabra |
| `musica-bajo-voz` | Música 18 dB o más bajo la voz, sin letra, cierre con energía |
| `ejemplos-reales` | Todo ejemplo nombrado se ve y es el real; cada marca nombrada en pantalla con su logo real, ningún ícono genérico; sin rótulo «Imagen generada con IA» |
| `nombres-correctos` | Cada nombre de producto o marca en pantalla y subtítulos está como en su fuente oficial; los cortes junto a un nombre propio se oyeron |
| `fotos-reales` | Fotos de personas reales, aprobadas y reveladas; ninguna cara hecha con IA |
| `marca` | Arroba, color de firma y letra de la plantilla; sin eyebrows ni colores puestos a mano |
| `animaciones-tiempo` | Cada animación entra en su palabra y dura lo suficiente para leerse |
| `luz-camaras` | Cámaras a ±5 % de luz entre sí, piel natural |
| `pantalla-final` | Recuadros vacíos y música hasta el último cuadro |
| `editable-limpio` | Pista de REFERENCIA apagada y 0 medios fuera de línea al exportar |
| `correcciones-anotadas` | Cada corrección está en `CORRECCIONES.md` con su `mm:ss` |

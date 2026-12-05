# Plantillas de estilo · elegir la piel de un video

Una **plantilla de estilo** es la piel completa de un video: paleta, letra, cómo entra y sale cada cosa, las
transiciones, el lenguaje de los íconos y las ilustraciones, el sonido y la música, y cómo se usa la cámara. Cada una
sale de una referencia de YouTube elegida por quien dirige la marca y adaptada a ella. Sirven para que los videos no
se vean todos iguales ni «como los de cualquiera que edita con IA».

## 1. Las dos entregas de cada plantilla

| Entrega | Para qué |
|---|---|
| **La versión renderizada** (`<id>-muestra.mp4`) | Ver cómo debe quedar. Es la referencia contra la que se compara el editable |
| **El editable de Premiere** (`<id>-premiere.xml` + piezas) | Usar sus piezas: cada elemento como `.mov` ProRes 4444 con transparencia, la cámara como clip nativo con Movimiento y Recortar, cada efecto de sonido como clip propio, sus fuentes y su LEEME |

Las plantillas viven en el repositorio privado del equipo (`equipo.json → repo_privado`, carpeta de estilos) y sus
muestras en la carpeta compartida. El instalador las deja en `EdicionYouTube/kit-privado/`.

## 2. Cómo se elige

1. **La elige la coordinación** al planear el video, por video completo o **por capítulo**. Si no está dicho, se
   pregunta antes de empezar: aplicar una plantilla que nadie eligió es trabajo tirado.
2. **Por capítulo:** dos capítulos seguidos nunca con la misma paleta **y** el mismo fondo.
3. **Por contenido:** la plantilla se escoge por lo que cuenta el tramo (una explicación con pasos, una demostración de
   una app, un caso con cifras, una advertencia), no por gusto del día. Cada ficha del catálogo dice para qué sirve.
4. **Una sola plantilla por tramo.** No se mezclan las piezas de dos plantillas en la misma escena.

## 3. Qué queda fijo en todas (la marca)

Sale de `equipo.json → marca` y del LEEME de cada plantilla:

- La **arroba** del canal, visible y discreta en todo el video.
- Un **toque del color de firma** por escena (un subrayado, un punto, un borde); nunca el color dominante salvo que la
  plantilla lo pida. Hay una versión para fondo oscuro y otra para fondo claro.
- **Zona segura:** nada a menos de 96 px del borde, nada encima de la cara.
- **Letra que se lee** a 52 px o más.
- **Todo ejemplo que se nombra se ve.**
- **Cada animación entra en la palabra que la nombra** y dura lo suficiente para leerse (≥ 2 s + 0.3 s por palabra;
  ≥ 4 s si explica).

## 4. El filtro anti-genérico (si una pieza cae aquí, no pasa)

- La entrada por omisión «se enfoca» (de borroso a nítido con escala) usada para todo. Cada plantilla trae su propia
  manera de entrar, medida en su referencia.
- Píldoras de vidrio oscuro, neón sobre negro, brillos y halos morados, degradados de banco de imágenes.
- Íconos de línea genéricos dentro de cuadritos redondeados. Cada plantilla dibuja sus íconos en su idioma (plumón,
  isométrico, papel, pictograma…).
- Texto palabra por palabra centrado como recurso por defecto.
- Un solo pop o whoosh para todo. Cada plantilla trae su paleta de sonido.
- Una sola curva de movimiento para todo. Cada plantilla define 2–3 curvas con nombre y para qué.
- Una sola letra para todo. Cada plantilla elige su letra libre (OFL). Prohibidas: Fraunces, Playfair, Inter como
  titular. Sin eyebrows (texto chiquito encima de un titular). Sin la combinación crema + latón.

## 5. Cómo se aplica en Premiere

1. Abrir el editable de la plantilla (EDITABLE.md §4) y tenerlo en otra pestaña de secuencia.
2. Copiar las piezas que pide el tramo (elementos de V3+, sus efectos de sonido de A3+) a la secuencia del video y
   **reemplazar sus textos** por los del video (EDITABLE.md §6): pedir el re-render con el texto nuevo o, si es un
   MOGRT, cambiarlo en Gráficos esenciales.
3. Las transiciones y los efectos de la plantilla vienen como **nativos** o como preajustes `.prfpset`: se importan una
   vez (panel Efectos → menú ☰ → Importar preajustes / Import Presets) y se aplican arrastrando.
4. Los colores salen **del tema** de la plantilla (su LEEME los lista con nombre). Nunca se escribe un color a mano.
5. Comparar contra `<id>-muestra.mp4`: misma entrada, mismo tiempo, mismo sonido.

## 6. Catálogo de plantillas

Cinco plantillas (diciembre de 2026), cada una con su muestra terminada y su editable de Premiere en el kit privado
(`estilos/<id>/` y la carpeta de entregas que indica `equipo.json`). Cada una trae su letra, su paleta, sus entradas y
salidas, sus íconos y sus sonidos; ninguna entra de borroso a nítido.

| Id | Nombre | Para qué contenido | No la uses para | Muestra y editable |
|---|---|---|---|---|
| `papel-editorial` | Papel y plumón | Tutoriales y paso a paso, procesos del negocio (bandejas, facturas, mensajes), índices: papel impreso que se anota a plumón en la palabra exacta, cámara quieta | Historias emotivas, tráileres de ritmo muy rápido | `papel-editorial-muestra.mp4` · `editable/papel-editorial-premiere.xml` |
| `pantalla-con-cara` | Te lo enseño en pantalla | Demos de una app: la pantalla real en una ventana, la cara siempre visible y el acercamiento con marcatexto en el botón que se nombra | Videos sin pantalla que mostrar, historias | `pantalla-con-cara-muestra.mp4` · `editable/pantalla-con-cara-premiere.xml` |
| `plumon-pizarron` | Plumón y pizarrón | Métodos y conceptos que se dibujan: cifras a plumón sobre el set, hojas pegadas, un pliego que se escribe trazo por trazo | Demos de pantalla largas | `plumon-pizarron-muestra.mp4` · `editable/plumon-pizarron-premiere.xml` |
| `ejecutivo-datos` | Tablero ejecutivo | Negocio con cifras (tiempo, dinero, multiplicadores): cada número se dibuja como anillo, columna o pictograma y corte seco de vuelta a cámara | Contenido emotivo o sin cifras | `ejecutivo-datos-muestra.mp4` · `editable/ejecutivo-datos-premiere.xml` |
| `plano-tecnico` | Plano técnico | Clases y demos proyectadas desde la computadora: la pantalla al centro en una ventana técnica, con cajas, cotas y llamadas que se trazan hacia lo que se nombra; la cara en recuadro fijo; funciona con 1 o 2 cámaras | Historias personales, contenido emotivo | `plano-tecnico-muestra.mp4` · `editable/plano-tecnico-premiere.xml` |

Todas funcionan con una sola cámara (los cortes a la segunda pasan a la primera con un acercamiento de 1.15–1.3×) y traen
su pieza para la pantalla proyectada desde la computadora.

Lo que es igual en todas (la marca): la arroba del canal visible y discreta todo el video, un toque del color de firma,
la zona segura (nada a menos de 96 px del borde ni encima de la cara) y letra que se lee de 52 px o más.

## 7. Si a una plantilla le falta algo

Si un tramo pide una pieza que la plantilla no tiene (una tabla, un contador, una pantalla de app), **no se inventa
una con otro estilo**. Se anota qué faltó, en qué `mm:ss` y por qué, y se manda a la coordinación: así se agrega a la
plantilla para todos. Mientras llega, se usa la pieza más simple de la misma plantilla o la toma de cámara.

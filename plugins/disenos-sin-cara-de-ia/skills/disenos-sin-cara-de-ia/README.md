# Diseños sin cara de IA

Una skill para Claude (un paquete de instrucciones que Claude sigue cuando lo necesitas) que funciona como tu
director de arte. Te ayuda a que tus diseños hechos con IA no se vean hechos con IA, porque parten de tu foto real:
tu cara, tu producto, tu local.

## Qué hace

- **Revisa tu foto:** te dice qué es real y no se toca, y si la foto sirve. Si no sirve, te dice cómo tomar otra
  con el celular.
- **Te da la indicación final** (el texto que pegas en ChatGPT junto con tu foto) para uno de 20 formatos: retrato
  para tu perfil, anuncio de oferta, menú, volante, ficha de propiedad, estado de WhatsApp y más.
- **Revisa la imagen que salió:** cuando la regresas y escribes «revísala», busca las 12 huellas de IA (las señales
  que delatan una imagen hecha con IA) y te da una corrección. Máximo dos vueltas.

## Qué no hace

- Claude no hace la imagen. La hace ChatGPT con tu foto y la indicación que Claude te da.
- No promete ventas ni que nadie note que se usó IA.
- No inventa clientes, testimonios, cifras ni «antes y después». Una imagen hecha con IA no se presenta como foto
  real de tus clientes o de tus resultados.

## Cómo se pone en Claude

Funciona también en el plan gratuito. En Claude, las skills aparecen como «Habilidades». Solo se hace una vez:

1. Descarga el archivo `disenos-sin-cara-de-ia.zip` (no lo abras: se sube tal cual).
2. En Claude, entra a **Configuración → Capacidades** y revisa que esté encendido **«Crear y editar archivos»**
   (en algunas cuentas se llama «Ejecución de código y creación de archivos»).
3. Entra a **Personalizar → Habilidades**.
4. Toca el botón **«+»**, luego **«+ Crear habilidad»** y después **«Cargar una habilidad»**.
5. Elige el archivo `.zip`. La habilidad aparece en tu lista con su interruptor encendido.

Pasos tomados del centro de ayuda de Claude (diciembre de 2026). Si algún botón cambió de nombre, sigue el mismo
camino: el súper prompt del configurador ya trae lo esencial.

## Cómo se usa, en 5 pasos

1. **Pon la skill en tu Claude.** Solo una vez.
2. **Arma tu súper prompt** en el configurador (disenos.lunesinergetico.com/configurador): tu foto, uno de los 20
   formatos, tu giro, para qué es y un texto corto de 6 palabras o menos. Toca «Copiar mi súper prompt».
3. **En Claude,** adjunta tu foto y pega el súper prompt. Claude revisa tu foto y te da la indicación para ChatGPT.
4. **En ChatGPT,** abre un chat nuevo, adjunta la misma foto, pega la indicación y envía. En uno o dos minutos sale
   tu diseño.
5. **Regresa la imagen a Claude** y escribe «revísala». Si te da una corrección, pégala en el mismo chat de ChatGPT.

## Antes de publicar

- ¿El texto dice exactamente lo que querías, letra por letra?
- ¿La cara es la tuya y el producto es el tuyo, sin cambios?
- ¿Apareció algo que tu negocio no tiene?

Si algo no coincide, no la publiques así. Si una red social te pregunta si la imagen se hizo con IA, contesta con
la verdad.

## Qué trae

| Archivo | Para qué |
|---|---|
| `SKILL.md` | Cómo trabaja Claude como tu director de arte |
| `CODIGOS.md` | Los 20 códigos y las frases para pegar en ChatGPT con tu foto |
| `FORMATOS.md` | Los 20 formatos, con su receta y un ejemplo de indicación |
| `HUELLAS.md` | Las 12 huellas de IA: cómo se ven, cómo se evitan y cómo se corrigen |
| `SUPER-PROMPT.md` | La plantilla que usa el configurador |

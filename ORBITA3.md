# Órbita 3: maquetación de ElPerchero

## Enlaces

| Qué | Enlace |
|---|---|
| Aplicación publicada | [ElPerchero en GitHub Pages](https://jvazlop.github.io/Armario-virtual/) |
| Página de componentes | [Componentes en GitHub Pages](https://jvazlop.github.io/Armario-virtual/componentes.html) |
| Archivo de Figma (versión «Entrega Órbita 2») | [Diseño de ElPerchero](https://www.figma.com/design/p5Lmh3AxWE67HLhqqP1ANf/Interfaz-web-Armario-virtual?node-id=177-508) |

GitHub Pages sirve la parte estática. Para probar el registro, el inicio de sesión y los cambios en el armario con la API, sigue la [puesta en marcha del README](README.md#puesta-en-marcha). Comprobamos que Inicio y Componentes responden en Pages; falta confirmar que la publicación recoge todos los últimos ajustes y probar el recorrido en una ventana privada.

## Decisiones

**Sass.** `scss/main.scss` reúne los parciales organizados con ITCSS y genera `css/main.css`, la hoja que cargan los HTML. Usamos `@use` y `@forward` para componer los módulos, y mixins para repetir los puntos de cambio, el foco y las transiciones sin copiar esas reglas en cada componente. Las capas se declaran con `@layer` y las clases de los componentes siguen BEM.

**Del sistema al código.** En Figma partimos de la paleta morada y rosa y de las tipografías Jacques Francois e Itim. En CSS, los colores base alimentan los tokens semánticos, como `--color-primary`, que usan los componentes. Los H1 usan `clamp()` para variar dentro de la escala entre móvil y escritorio. En el catálogo probamos un cambio temporal de los morados principales y comprobamos que los botones respondían en claro y oscuro; después restauramos los colores originales. Queda cotejar los nombres y los valores finales con Figma y trasladar allí las diferencias que se mantengan.

**Componentes.** El [catálogo](componentes.html) reúne botones, campos, casillas, subida de imagen, navegación, tarjetas, favoritos, mensajes, chat y perfil. Entre los ejemplos están los botones principal, oscuro, de contorno y desactivado, y los campos normal, con error y desactivado. El foco y el hover se pueden comprobar interactuando con los ejemplos. La SPA carga el HTML de cada pantalla y conserva sus componentes y su navegación.

**Diseño adaptable.** Flexbox reparte el alto entre la foto y los accesos de Inicio. Grid organiza las tarjetas y permite cambiar el número de columnas sin cambiar el HTML. Los puntos de cambio se definen en Sass con unidades `rem`:

| Ancho de la pantalla | Armario y Favoritos | Navegación |
|---|---|---|
| Menos de `48rem` | Dos columnas para dar espacio a la foto y al nombre de cada prenda. | Barra inferior. |
| Desde `48rem` hasta antes de `64rem` | Tres columnas para ver más prendas sin que las fotos dominen la pantalla. | Barra inferior. |
| Desde `64rem` | Cuatro columnas en el espacio de contenido junto al menú. | Menú lateral. |

La tarjeta también usa una *container query* en `scss/components/_card.scss`. Cuando su ancho interior es de `10rem` o menos, el nombre aprovecha toda la fila y la estrella pasa debajo. Con más espacio, la estrella queda a un lado. Se comprobó con dos tarjetas de 140 y 240 px en la misma ventana: cada una adoptó una distribución distinta sin cambiar el ancho de la pantalla. Esto cubre la adaptación por contenedor del criterio **RA2-f**.

**Modo oscuro.** Los tokens semánticos usan `light-dark()` para cambiar fondos, superficies y texto sin duplicar hojas de estilo. En Perfil → Configuración se puede elegir Claro, Oscuro o Según el sistema, que es la opción por defecto. Bienvenida, Login y Registro conservan el oscuro del mockup. Se midió el contraste de textos, estrellas, foco y el botón Guardar en Armario y Añadir prenda: los elementos medidos superaron sus referencias salvo los bordes de los campos, que se conservaron. Con `prefers-reduced-motion`, las tarjetas y los botones dejan de desplazarse al pasar el ratón.

### Justificaciones de los cambios respecto al diseño original

- **Inicio.** En móvil y tablet se mantiene la composición del mockup: cabecera morada, foto del armario, cuatro accesos en cuadrícula y navegación inferior. Las tarjetas aprovechan el alto disponible y sus iconos son más grandes para que los accesos destaquen. En escritorio se conserva el menú lateral.
- **Armario y Favoritos.** El mockup móvil muestra dos prendas por fila y la web conserva esa distribución en móvil. En tablet se muestran tres: con dos columnas y fotos cuadradas, las tarjetas ocupaban demasiado alto y se veían menos prendas de un vistazo. En escritorio hay cuatro columnas.
- **Añadir prenda.** La web necesita más campos que los que se ven en el mockup. Se agruparon la fotografía y los datos en dos paneles en escritorio para que el formulario sea más corto. En pantallas estrechas los paneles se apilan para que los campos tengan espacio.
- **Perfil.** Configuración abre un modal pequeño que reúne Usuarios, Componentes y el selector de tema. Así, las opciones de gestión quedan agrupadas dentro de Configuración y no ocupan una fila cada una en el perfil.

## Uso de IA y pendientes

El uso de IA está registrado en [`CHANGELOG.md`](CHANGELOG.md). Se utilizó como apoyo para integrar las funcionalidades de ambas ramas, preparar el despliegue en Render, añadir el selector de tema e incorporar la navegación sin recargas conservando los archivos HTML.

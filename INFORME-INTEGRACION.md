# Informe de integración de Armario Virtual

## Alcance y diferencias entre ramas

La integración se hizo en `feature/integracion-armario`, creada desde `main` (`13e03ee`). La rama solicitada como `manueltarea` figura en Git como `ManuelTarea` (`29e4f58`). Ambas ramas locales coincidían con sus referencias remotas al iniciar el trabajo. El directorio original se mantuvo separado: contenía una modificación en `bienvenida.html` y una carpeta `ElPerchero/` sin seguimiento. No hubo merge ni push.

| Rama | Qué aportaba |
|---|---|
| `main` | Once páginas HTML en la raíz, menú lateral, portada de Inicio con imagen y accesos rápidos, catálogo de componentes en dos temas, iconos y SCSS por capas. El armario, favoritos, detalle, chat y perfil contenían ejemplos estáticos. Los formularios de acceso y alta de prendas no guardaban datos y no había módulos JavaScript propios. |
| `ManuelTarea` | Páginas bajo `ElPerchero/`, CSS sin fuentes SCSS, 14 módulos JavaScript, API simulada y datos de prueba. Implementaba catálogo y detalle dinámicos, alta de prendas, favoritos, búsqueda, filtro y orden, acceso simulado, gestión de usuarios y contacto con soporte. `componentes.html` estaba vacío en esta rama. |

## Resultado funcional

| Área | Qué se conserva e integra |
|---|---|
| Navegación y diseño | Inicio, Bienvenida, menú, accesos rápidos, catálogo visual, iconos, chat de ejemplo y diseño de las pantallas de `main`. Se enlazan las vistas de Usuarios y Ayuda y soporte. |
| Armario | Las 14 prendas y 6 categorías de `ManuelTarea` se conservan. Se añaden Poncho, Kimono, Bata y Bikini, con dos categorías para los ejemplos sin ficha y sus estados de favorito originales. El detalle de «Chaqueta de ejemplo» sigue accesible sin `id` desde el catálogo de componentes. |
| Alta y favoritos | Alta con imagen, nombre, categoría y marca de favorito. El mismo favorito se guarda desde el armario, el detalle y Favoritos. El detalle muestra categoría, imagen y los datos disponibles de cada prenda. |
| Acceso y perfil | Login por nombre o correo, registro con sesión automática y redirección a Inicio, datos activos en Perfil y cierre de sesión. La sesión se mantiene al navegar y recargar; «Recuérdame» la mantiene al cerrar la pestaña. Login, registro público y Bienvenida son las rutas públicas. El modo de gestión del registro requiere sesión. |
| Usuarios y soporte | Alta, listado, edición y borrado de usuarios; el alta desde Usuarios conserva la sesión abierta. En soporte se carga `ayuda.txt`, se valida el formulario, se recuerda el último contacto mediante cookies y se pueden consultar y borrar los mensajes guardados. |

## Archivos y adaptaciones

- **HTML:** se modificaron las once páginas de `main`: `index.html`, `bienvenida.html`, `login.html`, `registro.html`, `armario.html`, `favoritos.html`, `anadir-prenda.html`, `prendaespecifica.html`, `perfil.html`, `chatbot.html` y `componentes.html`. Se incorporaron `usuarios.html` y `ayuda-soporte.html` con el menú y los componentes de `main`.
- **JavaScript:** `js/main.js` comprueba la sesión y carga el módulo de la vista. `sesion.js`, `login-form.js`, `registro.js` y `validacion.js` adaptan los formularios y su estado. `almacen.js` usa la API en el mismo origen. `armario.js` y `ui.js` comparten el renderizado del armario y Favoritos; `detalle.js` y `anadir-prenda.js` enlazan sus acciones al mismo catálogo. `usuarios.js` y `contacto.js` vinculan los formularios y los listados a la API. Los datos se insertan como texto, sin interpolar contenido editable como HTML.
- **SCSS:** se reutilizan rejillas, campos, botones y tarjetas para el buscador y las páginas incorporadas. Cambiaron `_base.scss` y los parciales `_campo.scss`, `_card.scss`, `_detalle-prenda.scss`, `_formulario-acceso.scss` y `_index.scss`; se añadió `_tabla-usuarios.scss` para la tabla con desplazamiento horizontal en pantallas estrechas. Se regeneraron `css/main.css` y `css/main.css.map` con Sass.
- **Datos y ejecución:** se incorporaron `db.json`, `ayuda.txt` y `.eslintrc.json`; `package.json` y `package-lock.json` combinan Sass con `json-server` y ESLint de las ramas de origen. El [README](README.md) explica cómo iniciar el servicio y contiene la cuenta de demostración.

## Buscador del armario

La vista conserva los controles de texto, categoría y orden de `ManuelTarea`, adaptados a los campos y la rejilla de `main`. La búsqueda se ejecuta al escribir, consulta la API junto con el filtro y el orden activos, muestra un recuento y distingue entre una búsqueda sin resultados y un fallo de carga. El listado ignora respuestas de búsquedas anteriores. Se comprobaron consultas por nombre, marca y color, categorías, orden ascendente y descendente, resultados vacíos y una prenda recién creada.

## Conflictos y decisiones

- **Dos estructuras y dos sistemas de estilos.** Se tomó la raíz de `main` como única ubicación de la aplicación. Se adaptaron al SCSS existente los componentes de `ManuelTarea`, sin importar su CSS completo ni duplicar páginas.
- **Ejemplos estáticos frente a datos dinámicos.** Las cuatro tarjetas de `main` pasaron a la colección existente para que también respondan a la búsqueda, los filtros y los cambios de favoritos. El detalle genérico se conservó como ejemplo independiente.
- **Entrada, credenciales y registro.** La URL raíz muestra Bienvenida cuando falta la sesión. Desde ahí se puede iniciar sesión o registrarse. `index.html` sigue siendo Inicio y el destino tras autenticarse. El formulario admite el usuario de `ManuelTarea` y el correo de `main`. Se conservó el nombre de la cuenta precargada y se cambiaron su correo y contraseña por datos de demostración. El login también admite registros antiguos con contraseña en el campo original; las altas usan un resumen SHA-256 sin sal.
- **Funcionalidades descritas y rutas reales.** La revisión del código de `ManuelTarea` no encontró acceso activo al modal de prenda ni edición o borrado de prendas en su versión final, aunque se citaban en su README. El enlace a `configuracion.html` no tenía una página de destino en ninguna rama; se conservó la opción deshabilitada de `main`.

## Validación

Las operaciones de escritura en navegador se ejecutaron contra una copia temporal de `db.json`. El fichero de la rama conserva los datos iniciales.

| Prueba | Resultado |
|---|---|
| Abrir `/` sin sesión; entrar por URL a páginas privadas | **Correcto.** Con el ajuste visual de entrada, `/` muestra Bienvenida. La protección de rutas privadas sigue enviando al login. |
| Login correcto y credenciales incorrectas | **Correcto.** Acceso verificado por correo y nombre. Campos vacíos y contraseña incorrecta mostraron errores sin iniciar sesión. |
| Login ↔ registro; alta y acceso a Inicio | **Correcto.** Se verificaron contraseña, confirmación y edad. El alta válida abrió Inicio con la nueva sesión. |
| Navegación, recarga y «Recuérdame» | **Correcto.** Sesión conservada al navegar y recargar. Con «Recuérdame», una pestaña nueva abrió Inicio. |
| Cerrar sesión y volver atrás | **Correcto.** El usuario volvió al login; retroceder no recuperó la página privada. |
| Armario autenticado y buscador | **Correcto.** 18 tarjetas iniciales. Búsqueda, filtro, ambos órdenes, contador, combinación de controles, respuesta fuera de orden y resultado vacío comprobados. |
| Alta de prenda, detalle y Favoritos | **Correcto.** Se guardó una imagen, se encontró la prenda nueva y se abrió su detalle. Se verificaron los cambios de favorito desde las tres vistas. |
| Perfil, Usuarios y Ayuda y soporte | **Correcto.** Edición reflejada en Perfil, alta y borrado de otra cuenta desde gestión, lectura de ayuda, validación de teléfono, envío, recuperación por cookie y borrado de mensaje. |
| Bienvenida, catálogo de componentes y ChatBot | **Correcto.** Se abrieron las tres páginas, se comprobó el enlace al detalle de ejemplo y se comprobó que la conversación de muestra seguía disponible. |
| Consola, enlaces y recursos | **Correcto en las rutas probadas.** Sin errores de consola en la pasada de Chromium. Se revisaron las referencias locales e IDs de los 13 HTML, las importaciones, los recursos de CSS y las URLs de imágenes de ejemplo (HTTP 200). Chromium canceló tres cargas de imágenes al redirigir una visita sin sesión; esas mismas imágenes se cargaron al abrir Componentes con sesión. |
| Compilación y lint | **Correcto.** `npm ci`, `npm start`, `npm run lint`, `npm run sass`, `npm run sass:prod`, arranque de `npm run sass:watch` y `git diff --check`. No había una suite de pruebas automatizadas en el repositorio. |
| Adaptación visual | **Comprobada en Chromium.** Bienvenida, login y registro se revisaron a 1440 y 375 px con los huecos reservados para las imágenes. También se comprobó el desbordamiento a 375 px en modo oscuro en las vistas de armario, perfil, usuarios y soporte. |

## Límites

La sesión solo protege la navegación de la demostración. La API de `json-server` no autentica solicitudes, no aplica roles y sirve datos compartidos. La integración funciona localmente con la API existente; no se probó en GitHub Pages ni en otros navegadores. ChatBot, Configuración y acceso con Google o Apple siguen siendo demostraciones o controles sin servicio asociado. No se validaron como funciones operativas.

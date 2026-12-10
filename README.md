# Armario-virtual

## Puesta en marcha

Desde la raíz del proyecto, en la rama `ManuelTarea`, con Node.js y npm instalados:

```bash
npm ci
npm start
```

Abre [http://localhost:3000/](http://localhost:3000/). Sin sesión se muestra Bienvenida, donde puedes elegir iniciar sesión o registrarte. Con una sesión activa se abre directamente Inicio. Puedes usar la cuenta de prueba:

- Usuario: `sadasdasdasda`
- Correo alternativo: `armario@example.com`
- Contraseña: `ArmarioDemo1`

`npm start` sirve las páginas y la API de demostración con `json-server`. Mantén el servidor en marcha mientras usas la aplicación. La demo parte de 18 prendas precargadas. Los registros, las prendas añadidas, los cambios en favoritos y los mensajes de soporte modifican el archivo local `db.json`. GitHub Pages no ejecuta esta API.

Usa únicamente datos de prueba.

Para comprobar JavaScript, ejecuta `npm run lint`. Para recompilar SCSS, usa `npm run sass`, `npm run sass:watch` para recompilación automática, o `npm run sass:prod` para la salida minificada.

## Descripción

ElPerchero es un armario virtual para organizar tus prendas y aprovechar mejor la ropa que ya tienes. La demo permite consultar, añadir y marcar prendas como favoritas. Recomendar combinaciones con IA sigue pendiente.

## Backlog

| Prioridad | Funcionalidad | Qué hace ahora | Estado |
|---|---|---|---|
| Alta | Listado de prendas | Cuadrícula con tarjetas que enlazan a una ficha independiente. | Implementada |
| Alta | Añadir prenda | Formulario con imagen y datos de la prenda, disponible con sesión iniciada. | Implementada |
| Alta | Editar y eliminar prendas | La ficha permite cambiar el favorito, pero no editar ni borrar la prenda. | Pendiente |
| Alta | Favoritos | Se pueden marcar y desmarcar desde las tarjetas o la ficha. Favoritos muestra las prendas marcadas. | Implementada |
| Media | Filtro por categoría | El selector filtra las prendas por tipo. | Implementada |
| Media | Búsqueda | El listado consulta la API al escribir. | Implementada |
| Media | Ordenación | La API ordena las prendas por nombre de A a Z o al revés. | Implementada |
| Media | API de demostración | `json-server` guarda prendas, categorías, usuarios y mensajes en `db.json`. | Implementada |
| Media | Registro e inicio de sesión | Acceso con nombre de usuario **o** correo y contraseña. La sesión se puede cerrar desde Perfil. | Implementada |
| Media | Gestión de usuarios | Listado, alta, edición y borrado con confirmación. | Implementada |
| Baja | Ayuda y contacto | Carga `ayuda.txt` y permite enviar, consultar y borrar mensajes en la demo. | Implementada |
| Baja | ChatBot de conjuntos | Conversación de ejemplo y barra de envío; no llama a una IA. | Pendiente |
| Baja | Perfil | Muestra los datos de la sesión y da acceso a Favoritos, Ayuda y Usuarios. Configuración está desactivada. | Parcial |
| Baja | Navegación sin recargas (SPA) | La aplicación navega entre páginas HTML. | Pendiente |

## Mapa de pantallas

| Vista | Ruta | Qué muestra |
|---|---|---|
| Bienvenida | `bienvenida.html` | Entrada a Iniciar sesión o Registrarse. |
| Inicio | `index.html` | Foto del armario y cuatro accesos rápidos: Añadir prenda, Armario, ChatBot y Favoritos. |
| Armario | `armario.html` | Prendas, búsqueda, filtro por categoría y orden por nombre. |
| Detalle | `prendaespecifica.html?id=X` | Ficha enlazada desde Armario o Favoritos: imagen, nombre, categoría, color, talla, marca, temporada, descripción y favorito. |
| Favoritos | `favoritos.html` | Prendas marcadas como favoritas. |
| Añadir prenda | `anadir-prenda.html` | Formulario con imagen JPG, PNG o WebP de hasta 1 MB y los datos de la prenda, incluido si es favorita. |
| ChatBot | `chatbot.html` | Conversación de ejemplo y barra de envío de demostración. |
| Perfil | `perfil.html` | Nombre, correo, Favoritos, Ayuda, Usuarios y Cerrar sesión. Configuración aparece desactivada. |
| Iniciar sesión | `login.html` | Nombre de usuario o correo, contraseña y opción «Recordarme». |
| Registro | `registro.html` | Alta con validaciones. El mismo formulario se reutiliza para gestionar usuarios. |
| Usuarios | `usuarios.html` | Listado con opciones de registro, edición y borrado. |
| Ayuda y soporte | `ayuda-soporte.html` | Texto de ayuda, formulario de contacto e historial de mensajes. |
| Componentes | `componentes.html` | Catálogo de componentes con ejemplos en claro y oscuro. |

## Hito 2 · Formularios

Registro y Contacto usan `novalidate` para que JavaScript gestione la validación y muestre los mensajes junto a cada campo. Las reglas comunes están en `js/validacion.js`.

### Mapa de validación

| Formulario | Campo | Regla | Mensaje o indicación de error |
|---|---|---|---|
| Registro | Nombre de usuario | Obligatorio, de 3 a 30 caracteres. | «Este campo es obligatorio» o «Usa entre 3 y 30 caracteres». |
| Registro | Correo electrónico | Obligatorio, con formato válido. | «Introduce un correo electrónico válido» si el formato no es correcto. |
| Registro | Contraseña | Obligatoria, al menos 8 caracteres, una mayúscula y un número. | Se indica qué condición falta. |
| Registro | Confirmar contraseña | Obligatoria y debe coincidir con la contraseña. | «Las contraseñas no coinciden» si son distintas. |
| Registro | Fecha de nacimiento | Obligatoria, válida, no futura y edad mínima de 14 años. | Se indica si la fecha no es válida, es futura o no alcanza la edad mínima. |
| Registro | Términos y condiciones | Hay que marcar la casilla. | «Este campo es obligatorio». |
| Registro | Notificaciones | Casilla opcional. | — |
| Contacto | Nombre | Obligatorio, de 2 a 50 caracteres. | Se indica si falta el nombre o no tiene la longitud permitida. |
| Contacto | Correo | Obligatorio, con formato válido. | «Introduce un correo electrónico válido» si el formato no es correcto. |
| Contacto | Teléfono | Obligatorio si se marca «Prefiero que me llaméis». Si se rellena, admite al menos 7 dígitos, espacios o guiones y un `+` inicial. | Se indica si falta el teléfono o si el formato no es válido. |
| Contacto | Motivo | Hay que seleccionar una opción del desplegable. | Se pide seleccionar un motivo. |
| Contacto | Mensaje | Obligatorio, de 10 a 500 caracteres. | Se avisa si tiene menos de 10 o más de 500 caracteres. |

### Qué está hecho y qué queda por comprobar

- Registro comprueba si el nombre o el correo ya están en uso. El mismo formulario permite editar un usuario y carga sus datos sin volver a pedir la contraseña. La vista Usuarios pide confirmación antes de borrar.
- Contacto incluye un contador de caracteres. Tras enviar un mensaje, guarda en cookies el nombre, el correo y, si se indicó, el teléfono durante 30 días para rellenarlos en la siguiente visita.
- Lo más delicado es validar el teléfono solo cuando corresponda y conservar los datos al cambiar entre alta y edición. Falta completar la revisión de casos de error y del flujo de edición y borrado.

## Hito 3 · API y sesión

`js/almacen.js` reúne las operaciones para consultar, crear, actualizar y borrar datos usando `fetch`. Las prendas, los usuarios y los mensajes se guardan en `db.json`, así que los cambios pueden verse desde otro navegador conectado a la misma API. Las operaciones son asíncronas: el código espera la respuesta con `await` y maneja los fallos con `try/catch`.

- **`POST /mensajes`** envía los datos de contacto como JSON. La API devuelve el mensaje guardado con su identificador.
- **`GET ayuda.txt`** pide un archivo estático y lee la respuesta como texto.

Después de registrarte, la aplicación inicia sesión automáticamente. Si ya tienes cuenta, puedes entrar con el nombre de usuario o el correo y tu contraseña. La sesión se guarda en `sessionStorage` por defecto y en `localStorage` con «Recordarme». Ese almacenamiento conserva la sesión del navegador; los datos de la aplicación se guardan a través de la API.

Las cuentas nuevas guardan un resumen SHA-256 sin sal de la contraseña. Se conserva compatibilidad con cuentas de prueba antiguas. La API de demostración no comprueba credenciales ni permisos en el servidor, por lo que este sistema no es apto para producción.

## Enlaces del proyecto

- **Tablero de investigación (FigJam):** [Ver tablero](https://www.figma.com/board/8RQsKcxiOTdO4fBIkMZgCk/Proyecto?node-id=27-35&t=LW5LJ4o6Hd9gvnUl-4)
- **Entrevista 1:** [Ver entrevista](https://www.figma.com/board/8RQsKcxiOTdO4fBIkMZgCk/Proyecto?node-id=82-295&t=LW5LJ4o6Hd9gvnUl-4)
- **Entrevista 2:** [Ver entrevista](https://www.figma.com/board/8RQsKcxiOTdO4fBIkMZgCk/Proyecto?node-id=82-313&t=LW5LJ4o6Hd9gvnUl-4)
- **Definición del MVP:** [Ver MVP](https://www.figma.com/board/8RQsKcxiOTdO4fBIkMZgCk/Proyecto?node-id=85-390&t=LW5LJ4o6Hd9gvnUl-4)
- **Persona principal — El indeciso:** [Ver persona](https://www.figma.com/board/8RQsKcxiOTdO4fBIkMZgCk/Proyecto?node-id=85-297&t=LW5LJ4o6Hd9gvnUl-4)
- **Persona secundaria — El organizador:** [Ver persona](https://www.figma.com/board/8RQsKcxiOTdO4fBIkMZgCk/Proyecto?node-id=85-297&t=LW5LJ4o6Hd9gvnUl-4)
- **Diseño en Figma:** [Ver diseño](https://www.figma.com/design/p5Lmh3AxWE67HLhqqP1ANf/Interfaz-web-Armario-virtual?m=auto&t=LjoV9GL9JNW9FhcY-6)
- **Prototipo interactivo:** [Ver prototipo version movil](https://www.figma.com/proto/p5Lmh3AxWE67HLhqqP1ANf/Interfaz-web-Armario-virtual?node-id=13-7&viewport=-870%2C221%2C0.12&t=5ct9fEZcd7oQZmC0-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=13%3A7&show-proto-sidebar=1&page-id=0%3A1)
- **Prototipo interactivo:**[Ver prototipo version desktop](https://www.figma.com/proto/p5Lmh3AxWE67HLhqqP1ANf/Interfaz-web-Armario-virtual?node-id=44-274&p=f&viewport=-1280%2C278%2C0.17&t=tkITsiFb8FMHJPLi-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=44%3A274&show-proto-sidebar=1&page-id=0%3A1)
- **Brief del proyecto:** [BRIEF.md](Brief.md)
- **Changelog:** [CHANGELOG.md](CHANGELOG.md)

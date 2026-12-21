# Armario-virtual

[Órbita 3: decisiones de maquetación, enlaces y pendientes](ORBITA3.md) · [Hito 4: decisiones y seguimiento de la SPA](DECISIONES.md)

## Puesta en marcha

Desde la raíz del proyecto, con Node.js 24 y npm instalados:

```bash
npm ci
npm start
```

Abre [http://localhost:3000/](http://localhost:3000/). Sin sesión se muestra Bienvenida, donde puedes elegir iniciar sesión o registrarte. Con una sesión activa se abre directamente Inicio. Puedes usar la cuenta de prueba:

- Usuario: `armario-demo`
- Correo alternativo: `armario@example.com`
- Contraseña: `ArmarioDemo1`

`npm start` sirve el frontend y la API con JSON Server `0.17.4` en el mismo puerto. El servidor escucha en `0.0.0.0` y usa `PORT` si está definida o `3000` en local. Las peticiones del navegador son relativas al mismo sitio.

La demo parte de 18 prendas precargadas. Los registros, las prendas añadidas, los cambios en favoritos y los mensajes de soporte se guardan en `db.json` y se conservan al reiniciar en local. Si editas el archivo a mano, reinicia el servidor para cargar los cambios. GitHub Pages no ejecuta esta API.

Para comprobar JavaScript, ejecuta `npm run lint`. Para recompilar SCSS, usa `npm run sass`, `npm run sass:watch` para recompilación automática, o `npm run sass:prod` para la salida minificada.

### Configurar el ChatBot de NVIDIA en local

1. Después de descargar el repositorio, copia `.env.example` como `.env` en la raíz del proyecto. En PowerShell puedes hacerlo con `Copy-Item .env.example .env`. Si ya tienes un `.env`, edítalo directamente.
2. Abre `.env` y añade tu propia clave de NVIDIA:

   ```dotenv
   NVIDIA_API_KEY=tu_clave_de_nvidia
   ```

3. Ejecuta `npm start` o reinicia el servidor si ya estaba abierto: Node lee `.env` al arrancar.

Git ignora `.env`. El repositorio incluye `.env.example` como plantilla, sin ninguna clave. Si no configuras la clave, el resto de la aplicación funciona y el ChatBot avisa de que aún no está configurado.

## Despliegue en Render

La configuración de Render usa `main`. En Render, elige **New → Web Service → Git Provider**, conecta el repositorio y rellena estos campos:

| Campo en Render | Valor |
|---|---|
| Repository | `jvazlop/Armario-virtual` |
| Name | `elperchero` (nombre del servicio existente) |
| Language / Runtime | `Node` |
| Branch | `main` |
| Region | `Frankfurt (EU Central)` |
| Root Directory | Déjalo vacío: `package.json` está en la raíz. |
| Build Command | `npm ci --omit=dev` |
| Start Command | `npm start` |
| Instance Type | `Free` |
| Environment Variables | `NODE_VERSION` = `24.21.0`. Render proporciona `PORT` (`10000` por defecto). |
| Health Check Path (Advanced) | `/` |
| Auto-Deploy | `Off`, para decidir cuándo volver a desplegar. |

El CSS compilado ya está en el repositorio. Usa un solo Web Service, sin servicios adicionales ni disco. Tras pulsar **Deploy Web Service** y ver el estado **Live**, abre la URL HTTPS `*.onrender.com` que indica Render y comparte ese enlace con el profesor.

Para comprobar la SPA en Render, inicia sesión, abre una ficha desde Armario y recarga su URL `/#/prendas/<id>`. Debe volver a abrir la misma ficha. Con la sesión activa, abre también `/prendaespecifica.html?id=<id>`: debe mostrar la ficha como documento independiente. Render recibe `/` al recargar la ruta con hash, así que no hace falta configurar redirecciones para la SPA.

El plan [Free](https://render.com/docs/free#free-web-services) usa almacenamiento temporal. **Al reiniciar, suspender (también por inactividad) o redesplegar se pierden las altas, las prendas añadidas, los cambios en favoritos y los mensajes.** El servicio vuelve a partir del `db.json` del commit desplegado. Render pausa el servicio tras 15 minutos sin tráfico; la primera visita después de la pausa puede tardar alrededor de un minuto.

Usa solo datos ficticios: correos de `example.com`, fechas de prueba, imágenes de muestra y contraseñas exclusivas de la demo. Los registros de usuarios (nombre, correo y fecha de nacimiento), las prendas y los mensajes son compartidos y consultables a través de la API. El inicio de sesión no protege esas operaciones ni separa los datos por visitante. El servidor no publica `db.json`, `/db`, `.git`, `.env` ni archivos de configuración.

## Descripción

ElPerchero es un armario virtual para organizar tus prendas y aprovechar mejor la ropa que ya tienes. La demo permite consultar, añadir y marcar prendas como favoritas. Con NVIDIA configurado, el ChatBot recomienda combinaciones a partir del inventario y los favoritos.

## Backlog

| Prioridad | Funcionalidad | Qué hace ahora | Estado |
|---|---|---|---|
| Alta | Listado de prendas | Cuadrícula con tarjetas que enlazan a una ficha independiente. | Implementada |
| Alta | Añadir prenda | Formulario con imagen y datos de la prenda, disponible con sesión iniciada. | Implementada |
| Alta | Eliminar prendas | Desde la ficha, «Borrar prenda» pide confirmación y elimina la prenda del Armario y de Favoritos. | Implementada |
| Alta | Editar prendas | La ficha permite cambiar si una prenda es favorita; editar el resto de sus datos queda pendiente. | Pendiente |
| Alta | Favoritos | Se pueden marcar y desmarcar desde las tarjetas o la ficha. Favoritos muestra las prendas marcadas. | Implementada |
| Media | Filtro por categoría | El selector filtra las prendas por tipo. | Implementada |
| Media | Búsqueda | El listado consulta la API al escribir. | Implementada |
| Media | Ordenación | La API ordena las prendas por nombre de A a Z o al revés. | Implementada |
| Media | API de demostración | `json-server` guarda prendas, categorías, usuarios y mensajes en `db.json`. | Implementada |
| Media | Registro e inicio de sesión | Acceso con nombre de usuario **o** correo y contraseña. La sesión se puede cerrar desde Perfil. | Implementada |
| Media | Gestión de usuarios | Listado, alta, edición y borrado con confirmación. | Implementada |
| Baja | Ayuda y contacto | Carga `ayuda.txt` y permite enviar, consultar y borrar mensajes en la demo. | Implementada |
| Baja | ChatBot de conjuntos | Sugiere combinaciones con prendas del Armario y Favoritos si se configura `NVIDIA_API_KEY`. | Implementada |
| Baja | Perfil | Muestra los datos de la sesión y da acceso a Favoritos, Ayuda y Configuración. | Implementada |
| Baja | Navegación sin recargas (SPA) | `index.html` cambia de pantalla mediante rutas hash. Los HTML conservan sus URL directas. | Implementada |

## Hito 4 · Navegación SPA

Entra desde `/` para navegar por la SPA. El router en `js/router.js` lee el hash, comprueba la sesión y carga el HTML de la pantalla con `fetch`. Con `DOMParser` extrae el contenido de cada página, incluida su cabecera y navegación, y lo monta sin recargar el documento. Las pantallas con lógica reutilizan el mismo controlador al abrirse en la SPA o como documento independiente.

Para Diseño, abre el archivo HTML por su URL directa en el mismo servidor. Cada documento conserva su estructura y su propio menú lateral cuando corresponde. Las pantallas privadas requieren una sesión activa en ambos modos.

Las rutas hash identifican pantallas del navegador; las peticiones a la API siguen usando rutas como `/prendas/17`. Las categorías se reutilizan en memoria durante la sesión de navegación, y JSON Server sigue guardando prendas, favoritos, usuarios y mensajes.

### Mapa de pantallas

| Vista | Ruta SPA | URL del HTML | Qué muestra |
|---|---|---|---|
| Bienvenida | `/#/bienvenida` | `/bienvenida.html` | Entrada a Iniciar sesión o Registrarse. |
| Inicio | `/#/` | `/index.html` (entrada SPA) | Foto del armario y accesos rápidos a Añadir prenda, Armario, ChatBot y Favoritos. |
| Armario | `/#/armario` | `/armario.html` | Listado de prendas, búsqueda, filtro por categoría y orden por nombre. |
| Detalle | `/#/prendas/17` | `/prendaespecifica.html?id=17` | Ficha enlazada desde Armario o Favoritos: imagen, nombre, categoría, color, talla, marca, temporada, descripción y estado de favorito. |
| Favoritos | `/#/favoritos` | `/favoritos.html` | Prendas marcadas como favoritas. |
| Añadir prenda | `/#/anadir-prenda` | `/anadir-prenda.html` | Formulario con imagen JPG, PNG o WebP de hasta 1 MB, ficha de la prenda, descripción opcional y casilla de favorito. |
| ChatBot | `/#/chatbot` | `/chatbot.html` | Asistente de estilo con recomendaciones del Armario y Favoritos. |
| Perfil | `/#/perfil` | `/perfil.html` | Nombre, correo, Favoritos, Ayuda y Cerrar sesión. Configuración reúne Usuarios, Componentes y el selector de tema: claro, oscuro o según el sistema (por defecto). |
| Iniciar sesión | `/#/login` | `/login.html` | Acceso con nombre de usuario o correo, contraseña y opción «Recordarme». |
| Registro | `/#/registro` | `/registro.html` | Alta pública con validaciones. El formulario también se usa en Gestión de usuarios. |
| Usuarios | `/#/usuarios` | `/usuarios.html` | Listado, alta, edición y borrado de usuarios. |
| Ayuda y soporte | `/#/ayuda-soporte` | `/ayuda-soporte.html` | Texto de ayuda, contacto e historial de mensajes. |
| Componentes | `/#/componentes` | `/componentes.html` | Catálogo de componentes en claro y oscuro. |

El alta desde Gestión usa `/#/registro?gestion=1` y la edición usa `/#/registro?id=<id>`. Sus equivalentes directos son `/registro.html?gestion=1` y `/registro.html?id=<id>`.

## Hito 2 · Formularios

Registro y Contacto usan `novalidate` para que JavaScript gestione la validación y muestre los mensajes junto a cada campo. Las reglas comunes están en `js/validacion.js`.

### Mapa de validación

| Formulario | Campo | Regla | Mensaje o indicación de error |
|---|---|---|---|
| Registro | Nombre de usuario | Obligatorio, de 3 a 30 caracteres. | «Este campo es obligatorio» o «Usa entre 3 y 30 caracteres». |
| Registro | Correo electrónico | Obligatorio, con formato válido. | «Introduce un correo electrónico válido» si el formato no es correcto. |
| Registro | Contraseña | Obligatoria, al menos 8 caracteres, una mayúscula y un número. | Se indica qué condición falta. |
| Registro | Confirmar contraseña | Obligatoria y debe coincidir con la contraseña. | «Las contraseñas no coinciden» si son distintas. |
| Registro | Fecha de nacimiento | Obligatoria, válida, no futura y edad entre 14 y 126 años, ambos incluidos. | Se indica si la fecha no es válida, es futura o queda fuera del intervalo de edad. |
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

`POST /sesion` comprueba la contraseña en el servidor y devuelve solo el identificador de usuario, el nombre y el correo para la sesión del navegador. Las cuentas nuevas guardan un hash scrypt con sal en `db.json`; las respuestas de la API no incluyen contraseñas ni hashes. Las cuentas de copias locales antiguas siguen siendo compatibles.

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

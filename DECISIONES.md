# Decisiones del proyecto — Hito 4

## 11/12/2026 — Migración de ElPerchero a una SPA

### Planteamiento inicial y uso del agente

Antes de empezar a programar, le pedí a OpenCode que analizara la rama `ManuelTarea` y me presentara distintas alternativas para el enrutamiento, la estructura de las vistas y el estado compartido. Quería conocer las ventajas e inconvenientes de cada opción y decidir cuál encajaba mejor con el proyecto, sin añadir frameworks ni cambiar el diseño que ya tenía hecho.

El agente propuso utilizar Hash Routing con una clase `Router`, etiquetas `<template>` dentro de `index.html` y un módulo ligero de estado compartido.

### Decisiones que tomé y por qué

- **Enrutamiento:** acepté Hash Routing porque permite cambiar de vista sin recargar la página, volver atrás y adelante y entrar directamente a una ruta. Además, evita tener que configurar nuevas rutas de frontend en el servidor que ya utilizo con JSON Server y Render.
- **Vistas:** cambié la propuesta de colocar todas las plantillas en `index.html`. ElPerchero es un trabajo de Cliente y Diseño, así que necesito conservar los HTML completos e independientes para que el profesor de Diseño pueda revisar su estructura semántica y sus estilos. Propuse cargar los archivos con `fetch()` y utilizar `DOMParser` para extraer únicamente su `<main>`.
- **Menú:** decidí conservar el `<aside>` de cada HTML independiente. Cuando se navega dentro de la SPA se utiliza solamente el menú de `index.html`, por lo que no aparecen dos menús. Esto permite conservar los documentos para Diseño, aunque parte del marcado del menú esté repetido.
- **Estado compartido:** acepté utilizar un módulo JavaScript ligero (`js/estado.js`) en lugar de una clase Store o una librería externa. Las categorías se reutilizan en memoria y las operaciones pendientes sobre prendas se coordinan entre vistas. JSON Server continúa siendo la fuente de los datos persistidos, y se conserva el sistema de sesión anterior.

Pedí al agente que preparase un plan por fases y que no empezase a programar hasta que lo hubiera revisado. Una vez acordada la arquitectura, aprobé las fases de forma progresiva y solicité que los cambios se subieran al repositorio.

## Seguimiento y trazabilidad

La siguiente tabla relaciona las fases de la conversación de OpenCode del 11/12/2026 con los commits de `ManuelTarea`.

| Fase | Qué se hizo y qué revisé | Commit |
|---|---|---|
| 1 | Router, Inicio, Bienvenida y ChatBot. Comprobé el funcionamiento en el navegador y expliqué que solo se extrae el `<main>` de cada pantalla. | `0b4282a` |
| 2a | Login, Perfil y cierre de sesión. Pregunté a qué pantalla se redirige al cerrar sesión. | `395603a` |
| 2b | Registro y Gestión de usuarios. Expliqué cómo `URLSearchParams` permite distinguir el registro público, el alta desde Gestión y la edición mediante los parámetros `gestion` e `id`. | `12ce6ae` |
| 3a | Armario, Favoritos y Detalle. Expliqué que una consulta puede obtener datos antiguos si termina antes que un guardado, y cómo se evita esperando las promesas pendientes con `Promise.allSettled()`. | `fafd99e` |
| 3b | Alta de prendas. Expliqué cómo el botón desactivado evita enviar dos veces el mismo formulario mientras se procesa la imagen y se guarda la prenda. | `fb7fdd3` |
| 4 | Ayuda, mensajes y catálogo de componentes. Expliqué que `AbortController` permite cancelar las lecturas al abandonar una vista. | `49aa1ba` |
| 5 | Documentación de las rutas SPA y de los HTML independientes en el README. | `b28810d` |

Durante el proceso entendí también que comprobar `signal.aborted` evita actualizar una vista que ya no está activa y que el contador `ultimaLectura` impide que una respuesta antigua sobrescriba otra más reciente.

## Orientación a objetos en JavaScript

La clase `Router`, situada en `js/router.js`, me ha permitido reconocer varias características de la orientación a objetos:

- **Clase e instancia:** `Router` define el funcionamiento del enrutador. En `main.js` se crea una instancia con `new Router().iniciar()`.
- **Atributos privados:** `#inicio` conserva una copia de la pantalla inicial y `#visita` guarda el controlador de cancelación de la navegación activa. El prefijo `#` impide acceder directamente a esos atributos desde fuera de la clase.
- **Métodos:** `iniciar()` es el método público que pone en marcha el router. Métodos privados como `#resolver()` y `#cargar()` se encargan de resolver la ruta y descargar la pantalla.
- **Encapsulación:** la lógica interna de navegación y cancelación queda dentro de la clase, de modo que no es necesario manipularla desde `main.js`.
- **Abstracción:** para iniciar la navegación basta con utilizar el método `iniciar()`, sin conocer todos los pasos internos necesarios para cargar una vista.
- **`this`:** permite acceder a los atributos y métodos de la instancia actual del router.

La clase no necesita un constructor explícito porque no recibe parámetros al crear la instancia. Tampoco se utiliza herencia, ya que no era necesaria para resolver este problema.

## Revisión y comprobaciones

El agente fue ejecutando `npm run lint` y revisando los cambios durante las distintas fases. Según la conversación, también realizó comprobaciones en el navegador local, tanto con la API real como con respuestas simuladas para probar errores y operaciones lentas. En la comprobación final utilizó una copia aislada de `db.json` para verificar el inicio de sesión, el alta de una prenda, la persistencia de favoritos, las rutas directas y el cierre de sesión.

Con esta forma de trabajar pude decidir la arquitectura antes de modificar el proyecto, revisar los resultados de cada fase y explicar el funcionamiento de los cambios antes de continuar. La comprobación de Render y la confirmación de las trazas en Langfuse quedan pendientes de verificar; la exportación de OpenCode documenta el trabajo realizado, pero no demuestra por sí sola que Langfuse haya recibido las interacciones.

## 21/12/2026 — Mensajes dañados en Soporte

En Soporte mostramos los mensajes válidos y agrupamos los registros que no se pudieron mostrar en un único aviso, para no saturar la pantalla.

## 21/12/2026 — Navegación en la página 404

El 404 conserva la navegación habitual cuando hay sesión. Así, si alguien buscaba una prenda, puede abrir Armario directamente y encontrarla sin tener que retroceder.

## 21/12/2026 — Espera y recuperación al abrir ElPerchero

El arranque usa la misma camiseta que el 404. La barra indica el tiempo máximo de espera; si ElPerchero no abre, cambia la ilustración y aparece una forma clara de reintentar. Cuando JavaScript no está disponible, mostramos directamente un mensaje sencillo con el enlace para volver a intentar.

## 21/12/2026 — Espera y recuperación del listado de prendas

Si falla una actualización, conservamos el último listado visible y avisamos de que los resultados son anteriores. Cuando todavía no hay listado, distinguimos entre carga, error y armario vacío. Damos hasta ocho segundos a la primera carga y cuatro a las consultas de filtros para que actualizar el listado no bloquee el recorrido.

## 21/12/2026 — Enlace a una prenda que ya no está

Si una prenda ya no está en el Armario, mostramos una sola acción: Volver al armario. Así la persona puede seguir navegando sin tener que elegir entre acciones que no necesita.

## 21/12/2026 — Volver al destino tras iniciar sesión

Si alguien abre un enlace que requiere sesión, después de identificarse vuelve a esa misma pantalla. Así puede seguir con lo que quería hacer sin pasar por Inicio ni buscar la prenda de nuevo.

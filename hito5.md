# Hito 5 — Pendientes de la auditoría

## 1. Recuperar el foco en Favoritos

- [ ] Al quitar una prenda con el teclado, mantener el foco dentro del listado. Ahora vuelve a `body` cuando desaparece la tarjeta. Llevarlo a la siguiente tarjeta, a la anterior si no hay siguiente o al botón **Ir al armario** si no quedan favoritas. Comprobar también qué pasa con el foco al borrar un usuario o un mensaje de soporte.

## 2. Completar los estados de la API

- [ ] Aplicar en **Usuarios, edición de usuario, Añadir prenda y Soporte** el mismo criterio de recuperación que ya usa el Armario: poner un límite a las lecturas, distinguir error de lista vacía y ofrecer **Reintentar** donde corresponda, sin recargar la vista ni perder los datos introducidos. Una escritura que falla no debe repetirse automáticamente.
- [ ] En **Editar usuario**, distinguir un usuario que ya no existe (`404`) de un fallo de conexión. En el primer caso, ofrecer **Volver a Usuarios**; en el segundo, **Reintentar**.
- [ ] En **Detalle de prenda**, permitir que la ficha aparezca aunque no lleguen las categorías, igual que ya ocurre en las tarjetas del Armario y Favoritos. Si llegan después, añadir el nombre de la categoría sin volver a cargar la ficha.
- [ ] En **ChatBot**, ofrecer una forma clara de volver a identificarse si caduca su sesión y conservar la consulta que se intentó enviar.

## 3. Mejorar la búsqueda y la navegación

- [ ] Conservar la búsqueda, la categoría y el orden del Armario al recargar o al volver desde una ficha. Guardarlos en la URL permitiría también compartir una búsqueda.
- [ ] Evitar una petición por cada tecla en el buscador. Probar una pausa corta antes de consultar, manteniendo la cancelación de consultas anteriores.
- [ ] Revisar el arranque en los **HTML directos restantes**. La pantalla de espera y el aviso sencillo sin JavaScript están implementados en `index.html` y `registro.html`; falta decidir cómo extenderlos sin duplicar marcado innecesariamente.

## 4. Accesibilidad y móvil

- [ ] Asociar los errores de Login, Registro y Soporte con sus campos mediante `aria-describedby` y reflejar su estado con `aria-invalid`. En Soporte, actualizar la etiqueta del teléfono cuando se marca **Prefiero que me llaméis** y pasa a ser obligatorio.
- [ ] Dar nombre accesible al diálogo de Configuración de Perfil, anunciar las respuestas nuevas del ChatBot y marcar la página actual con `aria-current="page"` de forma consistente. Revisar también el acceso directo al contenido principal con teclado.
- [ ] Mejorar la tabla de Usuarios en móvil para que **Editar** y **Borrar** sean fáciles de encontrar a 320 px. Dar a esas acciones nombres que identifiquen a qué usuario se refieren.

## 5. Comprobaciones pendientes

- [ ] Pasar en Render el recorrido principal y los casos de error: acceso a una ficha sin sesión, recarga de la ficha, `404`, fallo de red y reintento. Las pruebas realizadas hasta ahora para estos cambios fueron locales, en Chromium.
- [ ] Comprobar ChatBot con NVIDIA configurado. En la auditoría local se verificó la respuesta cuando el asistente no estaba configurado.
- [ ] Valorar una suite de regresión para rutas, estados de la API y foco. Actualmente está disponible `npm run lint`, pero no hay un script `npm test`.

**Si la aplicación deja de ser una demo:** aplicar autorización en el servidor y separar los datos por cuenta antes de usar datos reales. Las restricciones actuales de las pantallas no protegen las operaciones de la API compartida; esta limitación ya está recogida en el [README](README.md).

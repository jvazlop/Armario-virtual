# Armario-virtual

## Ejecutar la demo integrada

Desde la raíz del proyecto:

```bash
npm ci
npm start
```

Abre [http://localhost:3000/](http://localhost:3000/). Sin sesión se muestra Bienvenida, donde puedes elegir iniciar sesión o registrarte. Con una sesión activa se abre directamente Inicio. Puedes usar la cuenta de prueba:

- Usuario: `sadasdasdasda`
- Correo alternativo: `armario@example.com`
- Contraseña: `ArmarioDemo1`

`npm start` sirve las páginas y la API de demostración con el `json-server` del proyecto. Los cambios se guardan en `db.json`; las 18 prendas precargadas incluyen los ejemplos de ambas ramas. La demo funcional requiere esa API. Un alojamiento estático como GitHub Pages no ejecuta `json-server`.

La autenticación es académica: el navegador comprueba las credenciales, conserva la sesión y redirige las páginas privadas. La API simulada no comprueba sesiones ni permisos, y el resumen SHA-256 sin sal de las contraseñas nuevas no es apto para producción. Usa únicamente datos de prueba.

Para comprobar JavaScript, ejecuta `npm run lint`. Para recompilar SCSS, usa `npm run sass`, `npm run sass:watch` para recompilación automática, o `npm run sass:prod` para la salida minificada.

Consulta el [informe de integración](INFORME-INTEGRACION.md) para ver las decisiones y las pruebas realizadas.

### Créditos de las fotos de prendas

Las fotos de `img/prendas/` se sirven desde el proyecto. Son copias reducidas en WebP; la del bikini también se recortó para centrar la prenda.

| Prenda | Foto y autoría | Licencia |
|---|---|---|
| Poncho | [Poncho Poema](https://commons.wikimedia.org/wiki/File:2018_Poncho_Poema,_Carla_Fern%C3%A1ndez_01.jpg), RISD Museum | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Kimono | [Kimono 1977.359a](https://commons.wikimedia.org/wiki/File:Kimono_MET_1977.359a_F.jpg), The Metropolitan Museum of Art | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Bata | [BathrobeHungup](https://commons.wikimedia.org/wiki/File:BathrobeHungup.jpg), Glass Cobra | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Bikini | [Hat and Bikini](https://commons.wikimedia.org/wiki/File:Farmers_Market_Brickell_Underline_Miami_-_Hat_and_Bikini.jpg), Phillip Pessar | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

## Descripción

Este proyecto consiste en diseñar una aplicación de armario virtual que permita organizar las prendas de ropa y crear combinaciones mediante IA.
La idea es ayudar a las personas a aprovechar mejor la ropa que ya tienen, descubrir nuevas combinaciones y perder menos tiempo decidiendo qué ponerse.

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

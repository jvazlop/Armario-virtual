import { obtenerTodos } from './almacen.js';
import { renderizarListadoPrendas, renderizarMenu, marcarNavActivo, renderizarCargando, renderizarError } from './ui.js';
import { MENU_ITEMS } from './nav-items.js';

const menuUl = document.querySelector('.menu ul');
renderizarMenu(menuUl, MENU_ITEMS);
marcarNavActivo('favoritos.html');

const contenedor = document.getElementById('contenedor-favoritos');
renderizarCargando(contenedor);
try {
  const [favoritas, categorias] = await Promise.all([
    obtenerTodos('prendas', { favorita: true }),
    obtenerTodos('categorias')
  ]);
  renderizarListadoPrendas(contenedor, favoritas, categorias, 'No tienes prendas favoritas guardadas.');
} catch {
  renderizarError(contenedor, 'No se pudieron cargar las prendas favoritas.');
}

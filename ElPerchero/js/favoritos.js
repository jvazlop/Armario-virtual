import { obtenerTodos } from './almacen.js';
import { renderizarListadoPrendas, renderizarMenu, marcarNavActivo } from './ui.js';
import { MENU_ITEMS } from './nav-items.js';

const menuUl = document.querySelector('.menu ul');
renderizarMenu(menuUl, MENU_ITEMS);
marcarNavActivo('favoritos.html');

const contenedor = document.getElementById('contenedor-favoritos');
const favoritas = obtenerTodos('prendas').filter(p => p.favorita);

renderizarListadoPrendas(contenedor, favoritas, 'No tienes prendas favoritas guardadas.');
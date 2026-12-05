import { obtenerPorId } from './almacen.js';
import { MENU_ITEMS } from './nav-items.js';
import {
  renderizarDetallePrenda,
  renderizarError,
  actualizarTitulo,
  obtenerIdDesdeURL,
  renderizarMenu,
  marcarNavActivo
} from './ui.js';

const contenedor = document.getElementById('detalle-prenda');

function init() {
  const menuUl = document.querySelector('.menu ul');
  renderizarMenu(menuUl, MENU_ITEMS);
  marcarNavActivo('prendaespecifica.html');

  const id = obtenerIdDesdeURL();

  if (!id) {
    renderizarError(contenedor, 'No se ha especificado ninguna prenda');
    return;
  }

  const prenda = obtenerPorId('prendas', id);

  if (!prenda) {
    renderizarError(contenedor, 'Prenda no encontrada');
    return;
  }

  actualizarTitulo(prenda.nombre);
  renderizarDetallePrenda(contenedor, prenda);
}

document.addEventListener('DOMContentLoaded', init);
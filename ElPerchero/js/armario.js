import { obtenerTodos, obtenerPorCampo } from './almacen.js';
import { renderizarListadoPrendas, renderizarMenu, marcarNavActivo } from './ui.js';
import { MENU_ITEMS } from './nav-items.js';

document.addEventListener('DOMContentLoaded', () => {
  const menuUl = document.querySelector('.menu ul');
  renderizarMenu(menuUl, MENU_ITEMS);
  marcarNavActivo('armario.html');
  const contenedor = document.getElementById('listado-armario');
  const contador = document.getElementById('contador-prendas');
  const select = document.getElementById('filtro-categoria');

  const categorias = obtenerTodos('categorias');
  select.innerHTML = '<option value="todas">Todas</option>' +
    categorias.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');

  function renderizar() {
    const valor = select.value;
    let prendas = obtenerTodos('prendas');
    if (valor !== '' && valor !== 'todas') {
      prendas = obtenerPorCampo('prendas', 'categoriaId', Number(valor));
    }

    contador.textContent = `${prendas.length} prendas`;
    renderizarListadoPrendas(contenedor, prendas, 'No hay prendas en esta categoría.');
  }

  select.addEventListener('change', renderizar);
  renderizar();
});
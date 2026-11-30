import { obtenerTodos, obtenerPorCampo } from './almacen.js';
import { renderizarListadoPrendas } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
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
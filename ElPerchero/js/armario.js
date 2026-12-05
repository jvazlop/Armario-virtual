import { obtenerTodos } from './almacen.js';
import { renderizarListadoPrendas, renderizarMenu, marcarNavActivo, renderizarCargando, renderizarError } from './ui.js';
import { MENU_ITEMS } from './nav-items.js';

document.addEventListener('DOMContentLoaded', async () => {
  const menuUl = document.querySelector('.menu ul');
  renderizarMenu(menuUl, MENU_ITEMS);
  marcarNavActivo('armario.html');
  const contenedor = document.getElementById('listado-armario');
  const contador = document.getElementById('contador-prendas');
  const select = document.getElementById('filtro-categoria');

  renderizarCargando(contenedor);
  let categorias;
  try {
    categorias = await obtenerTodos('categorias');
  } catch {
    renderizarError(contenedor, 'No se pudo conectar con la API.');
    return;
  }
  select.innerHTML = '<option value="todas">Todas</option>' +
    categorias.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');

  async function renderizar() {
    renderizarCargando(contenedor);
    contador.textContent = '';
    select.disabled = true;
    try {
      const parametros = select.value === 'todas' ? undefined : { categoriaId: select.value };
      const prendas = await obtenerTodos('prendas', parametros);
      contador.textContent = `${prendas.length} prendas`;
      renderizarListadoPrendas(contenedor, prendas, categorias, 'No hay prendas en esta categoría.');
    } catch {
      renderizarError(contenedor, 'No se pudieron cargar las prendas.');
    } finally {
      select.disabled = false;
    }
  }

  select.addEventListener('change', renderizar);
  await renderizar();
});

import { obtenerTodos } from './almacen.js';
import { renderizarListadoPrendas, renderizarMenu, marcarNavActivo, renderizarCargando, renderizarError } from './ui.js';
import { MENU_ITEMS } from './nav-items.js';

document.addEventListener('DOMContentLoaded', async () => {
  const menuUl = document.querySelector('.menu ul');
  renderizarMenu(menuUl, MENU_ITEMS);
  marcarNavActivo('armario.html');
  const contenedor = document.getElementById('listado-armario');
  const contador = document.getElementById('contador-prendas');
  const filtro = document.getElementById('filtro-categoria');
  const buscador = document.getElementById('buscar-prendas');
  const orden = document.getElementById('orden-prendas');
  let ultimaPeticion = 0;

  renderizarCargando(contenedor);
  let categorias;
  try {
    categorias = await obtenerTodos('categorias');
  } catch {
    renderizarError(contenedor, 'No se pudo conectar con la API.');
    return;
  }
  for (const categoria of categorias) {
    filtro.add(new Option(categoria.nombre, categoria.id));
  }

  async function renderizar() {
    const peticion = ++ultimaPeticion;
    renderizarCargando(contenedor);
    contador.textContent = '';
    const parametros = new URLSearchParams({ _sort: 'nombre', _order: orden.value });
    const texto = buscador.value.trim();
    if (texto) parametros.set('q', texto);
    if (filtro.value !== 'todas') parametros.set('categoriaId', filtro.value);

    try {
      const prendas = await obtenerTodos('prendas', parametros);
      if (peticion !== ultimaPeticion) return;
      contador.textContent = prendas.length === 1 ? '1 prenda' : `${prendas.length} prendas`;
      renderizarListadoPrendas(contenedor, prendas, categorias, 'No hay prendas que coincidan con la búsqueda.');
    } catch {
      if (peticion === ultimaPeticion) {
        renderizarError(contenedor, 'No se pudieron cargar las prendas.');
      }
    }
  }

  buscador.addEventListener('input', renderizar);
  filtro.addEventListener('change', renderizar);
  orden.addEventListener('change', renderizar);
  await renderizar();
});

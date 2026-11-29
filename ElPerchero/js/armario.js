import { obtenerTodos, obtenerPorCampo } from './almacen.js';
import { abrirModalDetalle } from './ui.js';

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

    if (prendas.length === 0) {
      contenedor.innerHTML = `
        <div class="estado-vacio" style="grid-column: 1 / -1;">
          <p>No hay prendas en esta categoría.</p>
        </div>`;
      return;
    }

    contenedor.innerHTML = prendas.map(p => `
      <article class="prenda-card" data-id="${p.id}">
        <button class="prenda-enlace" data-id="${p.id}">
          <img src="${p.imagen}" alt="${p.nombre}" class="prenda-imagen" loading="lazy">
          <h3>${p.nombre}</h3>
        </button>
      </article>
    `).join('');

    contenedor.querySelectorAll('.prenda-enlace').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = prendas.find(x => x.id === Number(btn.dataset.id));
        if (p) abrirModalDetalle(p);
      });
    });
  }

  select.addEventListener('change', renderizar);
  renderizar();
});
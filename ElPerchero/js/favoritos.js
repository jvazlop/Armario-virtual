import { obtenerTodos } from './almacen.js';
import { abrirModalDetalle } from './ui.js';

const contenedor = document.getElementById('contenedor-favoritos');

function renderizarFavoritos() {
  const favoritas = obtenerTodos('prendas').filter(p => p.favorita);

  if (!favoritas || favoritas.length === 0) {
    contenedor.innerHTML = `
      <div class="estado-vacio" style="grid-column: 1 / -1;">
        <p>No tienes prendas favoritas guardadas.</p>
      </div>`;
    return;
  }

  contenedor.innerHTML = favoritas.map(p => `
    <article class="prenda-card" data-id="${p.id}">
      <button class="prenda-enlace" data-id="${p.id}">
        <img src="${p.imagen}" alt="${p.nombre}" class="prenda-imagen" loading="lazy">
        <h3>${p.nombre}</h3>
      </button>
    </article>
  `).join('');

  contenedor.querySelectorAll('.prenda-enlace').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = favoritas.find(x => x.id === Number(btn.dataset.id));
      if (p) abrirModalDetalle(p);
    });
  });
}

renderizarFavoritos();
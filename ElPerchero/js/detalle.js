import { obtenerPorId, obtenerTodos, actualizar } from './almacen.js';
import { MENU_ITEMS } from './nav-items.js';
import {
  renderizarDetallePrenda,
  renderizarError,
  renderizarCargando,
  actualizarTitulo,
  obtenerIdDesdeURL,
  renderizarMenu,
  marcarNavActivo
} from './ui.js';

const contenedor = document.getElementById('detalle-prenda');

async function init() {
  const menuUl = document.querySelector('.menu ul');
  renderizarMenu(menuUl, MENU_ITEMS);
  marcarNavActivo('prendaespecifica.html');

  const id = obtenerIdDesdeURL();

  if (!id) {
    renderizarError(contenedor, 'No se ha especificado ninguna prenda');
    return;
  }

  renderizarCargando(contenedor);
  let prenda;
  let categoria;
  try {
    const [resultado, categorias] = await Promise.all([
      obtenerPorId('prendas', id),
      obtenerTodos('categorias')
    ]);
    prenda = resultado;
    categoria = categorias.find(item => String(item.id) === String(prenda.categoriaId));
  } catch {
    renderizarError(contenedor, 'No se pudo cargar el detalle de la prenda.');
    return;
  }

  actualizarTitulo(prenda.nombre);
  renderizarDetallePrenda(contenedor, prenda, categoria);

  const estado = document.createElement('p');
  estado.setAttribute('role', 'status');
  contenedor.after(estado);
  contenedor.addEventListener('click', async e => {
    const boton = e.target.closest('[data-accion="toggle-favorito"]');
    if (!boton || boton.disabled) return;
    boton.disabled = true;
    estado.textContent = 'Guardando...';
    try {
      prenda = await actualizar('prendas', id, { favorita: !prenda.favorita });
      renderizarDetallePrenda(contenedor, prenda, categoria);
      estado.textContent = '';
    } catch {
      estado.textContent = 'No se pudo cambiar el favorito.';
      boton.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', init);

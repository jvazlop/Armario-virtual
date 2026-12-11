import { obtenerTodos, actualizar } from './almacen.js';
import { renderizarListadoPrendas } from './ui.js';

const lista = document.querySelector('#listado-prendas');
const estado = document.querySelector('#estado-listado');
const estadoFavorito = document.querySelector('#estado-favorito');
const buscador = document.querySelector('#buscar-prendas');
const filtro = document.querySelector('#filtro-categoria');
const orden = document.querySelector('#orden-prendas');
const contador = document.querySelector('#contador-prendas');
const favoritos = !buscador;
const pendientes = new Set();
let categorias;
let ultimaPeticion = 0;

async function renderizar() {
  const peticion = ++ultimaPeticion;
  const parametros = new URLSearchParams({ _sort: 'nombre', _order: orden?.value ?? 'asc' });
  if (favoritos) {
    parametros.set('favorita', 'true');
  } else {
    const texto = buscador.value.trim();
    if (texto) parametros.set('q', texto);
    if (filtro.value !== 'todas') parametros.set('categoriaId', filtro.value);
  }
  estado.textContent = 'Cargando prendas…';
  try {
    const prendas = await obtenerTodos('prendas', parametros);
    if (peticion !== ultimaPeticion) return;
    renderizarListadoPrendas(lista, prendas, categorias, pendientes);
    if (contador) contador.textContent = prendas.length === 1 ? '1 prenda' : `${prendas.length} prendas`;
    estado.textContent = prendas.length ? '' : favoritos
      ? 'No tienes prendas favoritas guardadas.'
      : 'No hay prendas que coincidan con la búsqueda.';
  } catch {
    if (peticion !== ultimaPeticion) return;
    lista.replaceChildren();
    if (contador) contador.textContent = '';
    estado.textContent = 'No se pudieron cargar las prendas.';
  }
}

lista.addEventListener('change', async evento => {
  const control = evento.target;
  const id = control.dataset.id;
  if (pendientes.has(id)) return;
  const favorita = control.checked;
  pendientes.add(id);
  control.disabled = true;
  estadoFavorito.textContent = 'Guardando favorito…';
  try {
    await actualizar('prendas', id, { favorita });
    estadoFavorito.textContent = favorita ? 'Añadida a favoritos.' : 'Quitada de favoritos.';
    pendientes.delete(id);
    if (favoritos || !control.isConnected) await renderizar();
  } catch {
    control.checked = !favorita;
    estadoFavorito.textContent = 'No se pudo cambiar el favorito.';
  } finally {
    pendientes.delete(id);
    const visible = lista.querySelector(`input[data-id="${CSS.escape(id)}"]`);
    if (visible) visible.disabled = false;
  }
});

try {
  categorias = await obtenerTodos('categorias');
  if (buscador) {
    for (const categoria of categorias) filtro.add(new Option(categoria.nombre, categoria.id));
    buscador.addEventListener('input', renderizar);
    filtro.addEventListener('change', renderizar);
    orden.addEventListener('change', renderizar);
  }
  await renderizar();
} catch {
  estado.textContent = 'No se pudo conectar con la API de demostración.';
}

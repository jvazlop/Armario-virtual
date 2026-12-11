import { obtenerTodos } from './almacen.js';
import { esperarCambiosFavorito, guardarFavorito, obtenerCategorias } from './estado.js';
import { renderizarListadoPrendas } from './ui.js';

export async function montar({ principal, modo, signal, enlace }) {
  const lista = principal.querySelector('#listado-prendas');
  const estado = principal.querySelector('#estado-listado');
  const estadoFavorito = principal.querySelector('#estado-favorito');
  const buscador = principal.querySelector('#buscar-prendas');
  const filtro = principal.querySelector('#filtro-categoria');
  const orden = principal.querySelector('#orden-prendas');
  const contador = principal.querySelector('#contador-prendas');
  const favoritos = modo === 'favoritos';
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
      await esperarCambiosFavorito();
      if (signal?.aborted || peticion !== ultimaPeticion) return;
      const prendas = await obtenerTodos('prendas', parametros, signal);
      if (signal?.aborted || peticion !== ultimaPeticion) return;
      renderizarListadoPrendas(lista, prendas, categorias, pendientes, enlace);
      if (contador) contador.textContent = prendas.length === 1 ? '1 prenda' : `${prendas.length} prendas`;
      estado.textContent = prendas.length ? '' : favoritos
        ? 'No tienes prendas favoritas guardadas.'
        : 'No hay prendas que coincidan con la búsqueda.';
    } catch {
      if (signal?.aborted || peticion !== ultimaPeticion) return;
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
      await guardarFavorito(id, favorita);
      if (signal?.aborted) return;
      estadoFavorito.textContent = favorita ? 'Añadida a favoritos.' : 'Quitada de favoritos.';
      pendientes.delete(id);
      if (favoritos || !control.isConnected) await renderizar();
    } catch {
      if (signal?.aborted) return;
      const visible = lista.querySelector(`input[data-id="${CSS.escape(id)}"]`);
      if (visible) visible.checked = !favorita;
      estadoFavorito.textContent = 'No se pudo cambiar el favorito.';
    } finally {
      pendientes.delete(id);
      const visible = lista.querySelector(`input[data-id="${CSS.escape(id)}"]`);
      if (visible) visible.disabled = false;
    }
  }, { signal });

  try {
    categorias = await obtenerCategorias();
    if (signal?.aborted) return;
    if (buscador) {
      for (const categoria of categorias) filtro.add(new Option(categoria.nombre, categoria.id));
      buscador.addEventListener('input', renderizar, { signal });
      filtro.addEventListener('change', renderizar, { signal });
      orden.addEventListener('change', renderizar, { signal });
    }
    await renderizar();
  } catch {
    if (!signal?.aborted) estado.textContent = 'No se pudo conectar con la API de demostración.';
  }
}

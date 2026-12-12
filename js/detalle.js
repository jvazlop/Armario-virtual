import { obtenerPorId } from './almacen.js';
import { borrarPrenda, esperarCambiosPrendas, guardarFavorito, obtenerCategorias } from './estado.js';
import { mostrarImagen } from './ui.js';

export async function montar({ principal, parametros, signal, navegar }) {
  const id = parametros.get('id');
  const detalle = principal.querySelector('#detalle-prenda');
  const estado = principal.querySelector('#estado-detalle');
  const favorito = principal.querySelector('#alternar-favorito');
  const borrar = principal.querySelector('#borrar-prenda');

  function bloquearAcciones(bloqueadas) {
    favorito.disabled = bloqueadas;
    borrar.disabled = bloqueadas;
  }

  function mostrarFavorito(favorita) {
    principal.querySelector('#insignia-favorito').hidden = !favorita;
    principal.querySelector('#detalle-favorita').textContent = favorita ? 'Sí' : 'No';
    favorito.textContent = favorita ? 'Quitar de favoritos' : 'Añadir a favoritos';
  }

  async function mostrarDetalle() {
    estado.textContent = 'Cargando prenda…';
    let prenda;
    try {
      await esperarCambiosPrendas();
      if (signal?.aborted) return;
      const [dato, categorias] = await Promise.all([
        obtenerPorId('prendas', id, signal),
        obtenerCategorias()
      ]);
      if (signal?.aborted) return;
      prenda = dato;
      const categoria = categorias.find(item => String(item.id) === String(prenda.categoriaId));
      principal.querySelector('#nombre-prenda').textContent = prenda.nombre;
      principal.querySelector('#categoria-prenda').textContent = categoria?.nombre ?? 'Sin categoría';
      const descripcion = principal.querySelector('#descripcion-prenda');
      descripcion.textContent = prenda.descripcion ?? '';
      descripcion.hidden = !prenda.descripcion;
      for (const propiedad of ['color', 'talla', 'marca', 'temporada']) {
        principal.querySelector(`#detalle-${propiedad}`).textContent = prenda[propiedad] || '—';
      }
      principal.querySelector('#propiedades-prenda').hidden = false;
      mostrarImagen(detalle.querySelector('figure'), prenda, 'c-detalle-prenda__foto');
      mostrarFavorito(prenda.favorita);
      principal.querySelector('#favorito-ejemplo').hidden = true;
      principal.querySelector('#acciones-detalle').hidden = false;
      borrar.hidden = false;
      document.title = `ElPerchero - ${prenda.nombre}`;
      detalle.hidden = false;
      estado.textContent = '';
    } catch {
      if (!signal?.aborted) estado.textContent = 'No se pudo cargar el detalle de la prenda.';
      return;
    }

    favorito.addEventListener('click', async () => {
      bloquearAcciones(true);
      estado.textContent = 'Guardando favorito…';
      try {
        prenda = await guardarFavorito(id, !prenda.favorita);
        if (signal?.aborted) return;
        mostrarFavorito(prenda.favorita);
        estado.textContent = prenda.favorita ? 'Añadida a favoritos.' : 'Quitada de favoritos.';
      } catch {
        if (!signal?.aborted) estado.textContent = 'No se pudo cambiar el favorito.';
      } finally {
        bloquearAcciones(false);
      }
    }, { signal });

    borrar.addEventListener('click', async () => {
      if (!confirm(`¿Quieres borrar «${prenda.nombre}» del armario? Esta acción no se puede deshacer.`)) return;

      bloquearAcciones(true);
      estado.textContent = 'Borrando prenda…';
      try {
        await borrarPrenda(id);
      } catch (error) {
        if (error.status !== 404) {
          if (!signal?.aborted) {
            estado.textContent = 'No se pudo borrar la prenda. Inténtalo de nuevo.';
            bloquearAcciones(false);
          }
          return;
        }
      }
      if (!signal?.aborted) navegar('armario.html');
    }, { signal });
  }

  if (id === null) {
    principal.querySelector('#foto-prenda-ejemplo').hidden = false;
    detalle.hidden = false;
  } else if (id.trim()) {
    await mostrarDetalle();
  } else {
    estado.textContent = 'No se ha especificado ninguna prenda.';
  }
}

import { obtenerPorId } from './almacen.js';
import { borrarPrenda, esperarCambiosPrendas, guardarFavorito, obtenerCategorias } from './estado.js';
import { mostrarImagen } from './ui.js';

const PLAZO_DETALLE = 8000;

export async function montar({ principal, parametros, signal, navegar }) {
  const id = parametros.get('id');
  const detalle = principal.querySelector('#detalle-prenda');
  const estado = principal.querySelector('#estado-detalle');
  const cabecera = principal.querySelector('#cabecera-detalle');
  const noDisponible = principal.querySelector('#prenda-no-disponible');
  const tituloNoDisponible = principal.querySelector('#titulo-prenda-no-disponible');
  const reintentar = principal.querySelector('#reintentar-detalle');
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

  function mostrarPrendaNoDisponible(mensaje = tituloNoDisponible.textContent) {
    cabecera.hidden = true;
    estado.textContent = '';
    tituloNoDisponible.textContent = mensaje;
    noDisponible.hidden = false;
    document.title = `ElPerchero - ${mensaje}`;
    tituloNoDisponible.focus({ preventScroll: true });
  }

  async function mostrarDetalle() {
    const focoEnReintentar = document.activeElement === reintentar;
    const plazo = AbortSignal.timeout(PLAZO_DETALLE);
    const cancelacion = signal ? AbortSignal.any([signal, plazo]) : plazo;
    reintentar.hidden = true;
    estado.textContent = 'Cargando prenda…';
    if (focoEnReintentar) estado.focus({ preventScroll: true });

    function mostrarFallo() {
      if (signal?.aborted) return;
      estado.textContent = 'No hemos podido cargar esta prenda.';
      reintentar.hidden = false;
      if (document.activeElement === estado) reintentar.focus({ preventScroll: true });
    }

    let prenda;
    let cargaCategorias;
    try {
      await esperarCambiosPrendas(cancelacion);
      cargaCategorias = obtenerCategorias(cancelacion).then(
        datos => ({ datos }),
        error => ({ error })
      );
      prenda = await obtenerPorId('prendas', id, cancelacion);
      cancelacion.throwIfAborted();
    } catch (error) {
      if (signal?.aborted) return;
      if (error.status === 404) {
        mostrarPrendaNoDisponible();
      } else {
        mostrarFallo();
      }
      return;
    }

    try {
      const { datos, error } = await cargaCategorias;
      cancelacion.throwIfAborted();
      if (error) throw error;
      const categoria = datos.find(item => String(item.id) === String(prenda.categoriaId));
      const nombre = principal.querySelector('#nombre-prenda');
      nombre.textContent = prenda.nombre;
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
      principal.querySelector('#acciones-detalle').hidden = false;
      borrar.hidden = false;
      document.title = `ElPerchero - ${prenda.nombre}`;
      detalle.hidden = false;
      estado.textContent = '';
      if (document.activeElement === estado) {
        nombre.tabIndex = -1;
        nombre.focus({ preventScroll: true });
      }
    } catch {
      mostrarFallo();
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

  if (!id?.trim()) {
    mostrarPrendaNoDisponible('Este enlace no indica qué prenda abrir');
    return;
  }

  reintentar.addEventListener('click', mostrarDetalle, { signal });
  await mostrarDetalle();
}

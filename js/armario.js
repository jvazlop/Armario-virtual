import { obtenerTodos } from './almacen.js';
import { esperarCambiosPrendas, guardarFavorito, obtenerCategorias } from './estado.js';
import { actualizarCategoriasPrendas, renderizarListadoPrendas } from './ui.js';

const PLAZO_INICIAL = 8000;
const PLAZO_FILTROS = 4000;
const ESPERA_ILUSTRACION = 250;

export async function montar({ principal, modo, signal, enlace }) {
  const lista = principal.querySelector('#listado-prendas');
  const panel = principal.querySelector('#panel-listado');
  const tituloListado = principal.querySelector('.c-armario__listado > h2');
  const estado = principal.querySelector('#estado-listado');
  const ilustracion = principal.querySelector('#ilustracion-listado');
  const reintentar = principal.querySelector('#reintentar-listado');
  const limpiar = principal.querySelector('#limpiar-busqueda');
  const accionVacio = principal.querySelector('#accion-listado');
  const estadoFavorito = principal.querySelector('#estado-favorito');
  const buscador = principal.querySelector('#buscar-prendas');
  const filtro = principal.querySelector('#filtro-categoria');
  const estadoCategorias = principal.querySelector('#estado-categorias');
  const avisoCategorias = principal.querySelector('#aviso-categorias');
  const reintentarCategorias = principal.querySelector('#reintentar-categorias');
  const textoReintentarCategorias = principal.querySelector('#texto-reintentar-categorias');
  const orden = principal.querySelector('#orden-prendas');
  const contador = principal.querySelector('#contador-prendas');
  const favoritos = modo === 'favoritos';
  const pendientes = new Set();
  let categorias;
  let consultaActiva;
  let ultimaConsulta;

  async function cargarCategorias() {
    if (reintentarCategorias?.getAttribute('aria-disabled') === 'true') return;
    const plazo = AbortSignal.timeout(PLAZO_INICIAL);
    const cancelacion = signal ? AbortSignal.any([signal, plazo]) : plazo;
    if (estadoCategorias) {
      estadoCategorias.textContent = 'Cargando categorías…';
      reintentarCategorias.setAttribute('aria-disabled', 'true');
      textoReintentarCategorias.textContent = 'Reintentando…';
    }

    try {
      const datos = await obtenerCategorias(cancelacion);
      cancelacion.throwIfAborted();
      if (filtro) {
        filtro.append(...datos.map(item => new Option(item.nombre, item.id)));
        filtro.disabled = datos.length === 0;
        estadoCategorias.classList.remove('c-armario__estado-categorias--solo-lectura');
        estadoCategorias.textContent = datos.length ? '' : 'No hay categorías disponibles.';
        if (document.activeElement === reintentarCategorias) {
          (filtro.disabled ? estadoCategorias : filtro).focus();
        }
        avisoCategorias.hidden = true;
      }

      categorias = datos;
      actualizarCategoriasPrendas(lista, categorias);
    } catch {
      if (!signal?.aborted && estadoCategorias) {
        estadoCategorias.classList.add('c-armario__estado-categorias--solo-lectura');
        estadoCategorias.textContent = 'Categorías no disponibles.';
        avisoCategorias.hidden = false;
      }
    } finally {
      if (reintentarCategorias) {
        reintentarCategorias.removeAttribute('aria-disabled');
        textoReintentarCategorias.textContent = 'Reintentar categorías';
      }
    }
  }

  function mostrarEstado(mensaje, { imagen, compacto = false, error = false, advertencia = false, sinCoincidencias = false, vacio = false } = {}) {
    const focoAnterior = document.activeElement;
    const devolverFoco = (!error && reintentar === focoAnterior) || (!mensaje && panel.contains(focoAnterior));
    panel.hidden = !mensaje;
    panel.classList.toggle('c-armario__panel-estado--compacto', compacto);
    panel.classList.toggle('c-armario__panel-estado--advertencia', advertencia);
    if (estado.textContent !== mensaje) estado.textContent = mensaje;
    ilustracion.hidden = !imagen;
    if (imagen) ilustracion.src = imagen;
    reintentar.hidden = !error;
    if (limpiar) limpiar.hidden = !sinCoincidencias;
    accionVacio.hidden = !vacio;
    if (devolverFoco) {
      const destino = mensaje ? estado : tituloListado;
      destino.tabIndex = -1;
      destino.focus({ preventScroll: true });
    }
  }

  async function renderizar(plazo, filtrando = false) {
    consultaActiva?.abort();
    const consulta = new AbortController();
    consultaActiva = consulta;
    ultimaConsulta = { plazo, filtrando };
    const cancelacion = signal ? AbortSignal.any([signal, consulta.signal]) : consulta.signal;
    const vigente = () => consultaActiva === consulta && !signal?.aborted;
    const hayPrendas = lista.childElementCount > 0;
    const mensajeCarga = hayPrendas ? 'Reorganizando tu armario…' : 'Estamos reorganizando el armario…';
    const imagenCarga = filtrando ? 'img/prendas-filtrando.svg' : 'img/prendas-reorganizando.svg';
    const parametros = new URLSearchParams({ _sort: 'nombre', _order: orden?.value ?? 'asc' });
    const texto = buscador?.value.trim();
    const categoria = filtro?.value;
    const hayFiltros = Boolean(texto || (categoria && categoria !== 'todas'));
    if (favoritos) parametros.set('favorita', 'true');
    if (texto) parametros.set('q', texto);
    if (categoria && categoria !== 'todas') parametros.set('categoriaId', categoria);

    mostrarEstado(mensajeCarga, { compacto: hayPrendas });
    if (contador && !hayPrendas) contador.textContent = '';
    const ilustrarEspera = window.setTimeout(() => {
      if (vigente()) mostrarEstado(mensajeCarga, { imagen: imagenCarga, compacto: hayPrendas });
    }, ESPERA_ILUSTRACION);
    const limitarEspera = window.setTimeout(() => consulta.abort(), plazo);
    try {
      await esperarCambiosPrendas(cancelacion);
      const prendas = await obtenerTodos('prendas', parametros, cancelacion);
      cancelacion.throwIfAborted();
      renderizarListadoPrendas(lista, prendas, categorias, pendientes, enlace);
      if (contador) contador.textContent = prendas.length === 1 ? '1 prenda' : `${prendas.length} prendas`;

      if (prendas.length) {
        mostrarEstado('');
      } else if (hayFiltros) {
        mostrarEstado('No encontramos prendas con esos filtros. Prueba a quitarlos y busca de nuevo.', {
          imagen: 'img/percha-vacia.svg',
          sinCoincidencias: true
        });
      } else {
        const mensaje = favoritos
          ? 'Todavía no tienes favoritos. Marca con una estrella las prendas que más te gustan.'
          : 'Tu armario está listo para su primera prenda. Añade una y la verás aquí.';
        mostrarEstado(mensaje, { imagen: 'img/percha-vacia.svg', vacio: true });
      }
    } catch {
      if (!vigente()) return;
      const filtrosNoAplicados = hayPrendas && filtrando;
      let mensaje = 'No hemos podido cargar las prendas.';
      if (filtrosNoAplicados) {
        mensaje = 'No se han aplicado los filtros. Sigues viendo los resultados anteriores.';
      } else if (hayPrendas) {
        mensaje = 'No se pudieron actualizar las prendas. Mostramos los resultados anteriores.';
      }
      mostrarEstado(mensaje, {
        imagen: hayPrendas ? undefined : 'img/camiseta-desplomada.svg',
        compacto: hayPrendas,
        error: true,
        advertencia: filtrosNoAplicados
      });
    } finally {
      window.clearTimeout(ilustrarEspera);
      window.clearTimeout(limitarEspera);
    }
  }

  reintentarCategorias?.addEventListener('click', cargarCategorias, { signal });
  reintentar.addEventListener('click', () => renderizar(ultimaConsulta.plazo, ultimaConsulta.filtrando), { signal });
  const aplicarFiltros = () => renderizar(PLAZO_FILTROS, true);
  buscador?.addEventListener('input', aplicarFiltros, { signal });
  filtro?.addEventListener('change', aplicarFiltros, { signal });
  orden?.addEventListener('change', aplicarFiltros, { signal });
  limpiar?.addEventListener('click', () => {
    buscador.value = '';
    filtro.value = 'todas';
    buscador.focus();
    aplicarFiltros();
  }, { signal });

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
      if (favoritos || !control.isConnected) await renderizar(PLAZO_FILTROS);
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

  cargarCategorias();
  await renderizar(PLAZO_INICIAL);
}

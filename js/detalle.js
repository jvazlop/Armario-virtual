import { obtenerPorId, obtenerTodos, actualizar } from './almacen.js';
import { mostrarImagen } from './ui.js';

const id = new URLSearchParams(location.search).get('id');
const detalle = document.querySelector('#detalle-prenda');
const estado = document.querySelector('#estado-detalle');
const favorito = document.querySelector('#alternar-favorito');

function mostrarFavorito(favorita) {
  document.querySelector('#insignia-favorito').hidden = !favorita;
  document.querySelector('#detalle-favorita').textContent = favorita ? 'Sí' : 'No';
  favorito.textContent = favorita ? 'Quitar de favoritos' : 'Añadir a favoritos';
}

async function mostrarDetalle() {
  estado.textContent = 'Cargando prenda…';
  let prenda;
  try {
    const [dato, categorias] = await Promise.all([
      obtenerPorId('prendas', id),
      obtenerTodos('categorias')
    ]);
    prenda = dato;
    const categoria = categorias.find(item => String(item.id) === String(prenda.categoriaId));
    document.querySelector('#nombre-prenda').textContent = prenda.nombre;
    document.querySelector('#categoria-prenda').textContent = categoria?.nombre ?? 'Sin categoría';
    const descripcion = document.querySelector('#descripcion-prenda');
    descripcion.textContent = prenda.descripcion ?? '';
    descripcion.hidden = !prenda.descripcion;
    for (const propiedad of ['color', 'talla', 'marca', 'temporada']) {
      document.querySelector(`#detalle-${propiedad}`).textContent = prenda[propiedad] || '—';
    }
    document.querySelector('#propiedades-prenda').hidden = false;
    mostrarImagen(detalle.querySelector('figure'), prenda, 'c-detalle-prenda__foto');
    mostrarFavorito(prenda.favorita);
    document.querySelector('#favorito-ejemplo').hidden = true;
    document.querySelector('#acciones-detalle').hidden = false;
    document.title = `ElPerchero - ${prenda.nombre}`;
    detalle.hidden = false;
    estado.textContent = '';
  } catch {
    estado.textContent = 'No se pudo cargar el detalle de la prenda.';
    return;
  }

  favorito.addEventListener('click', async () => {
    favorito.disabled = true;
    estado.textContent = 'Guardando favorito…';
    try {
      prenda = await actualizar('prendas', id, { favorita: !prenda.favorita });
      mostrarFavorito(prenda.favorita);
      estado.textContent = prenda.favorita ? 'Añadida a favoritos.' : 'Quitada de favoritos.';
    } catch {
      estado.textContent = 'No se pudo cambiar el favorito.';
    } finally {
      favorito.disabled = false;
    }
  });
}

if (id === null) {
  document.querySelector('#foto-prenda-ejemplo').hidden = false;
  detalle.hidden = false;
} else if (id.trim()) {
  await mostrarDetalle();
} else {
  estado.textContent = 'No se ha especificado ninguna prenda.';
}

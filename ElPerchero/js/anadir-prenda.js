import { crear, obtenerTodos } from './almacen.js';

const form = document.querySelector('.formulario-prenda');
const categoria = form.elements.categoria;
const boton = form.querySelector('[type="submit"]');
const estado = document.getElementById('estado-prenda');

async function cargarCategorias() {
  try {
    const categorias = await obtenerTodos('categorias');
    for (const item of categorias) {
      categoria.add(new Option(item.nombre, item.id));
    }
    boton.disabled = !categorias.length;
    estado.textContent = categorias.length ? '' : 'No hay categorías disponibles.';
  } catch {
    estado.textContent = 'No se pudieron cargar las categorías.';
  }
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (boton.disabled) return;
  const nombre = form.elements.tipo_prenda.value.trim();
  if (!nombre) {
    estado.textContent = 'Escribe el nombre de la prenda.';
    return;
  }
  const archivo = form.elements.imagen_prenda.files[0];
  if (archivo.size > 1024 * 1024) {
    estado.textContent = 'La imagen debe ocupar como máximo 1 MB.';
    return;
  }

  const prenda = {
    nombre,
    categoriaId: Number(categoria.value),
    color: '-',
    talla: '-',
    marca: '-',
    temporada: '-',
    descripcion: '',
    favorita: form.elements.favorita.checked
  };
  boton.disabled = true;
  estado.textContent = 'Guardando prenda...';
  try {
    prenda.imagen = await new Promise((resolve, reject) => {
      const lector = new FileReader();
      lector.onload = () => resolve(lector.result);
      lector.onerror = reject;
      lector.readAsDataURL(archivo);
    });
    await crear('prendas', prenda);
    form.reset();
    estado.textContent = 'Prenda guardada.';
  } catch {
    estado.textContent = 'No se pudo guardar la prenda.';
  } finally {
    boton.disabled = false;
  }
});

cargarCategorias();

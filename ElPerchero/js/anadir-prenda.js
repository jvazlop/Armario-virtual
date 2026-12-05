import { crear, obtenerTodos } from './almacen.js';
import { obtenerValor } from './sesion.js';

const form = document.querySelector('.formulario-prenda');
const categoria = form.elements.categoria;
const boton = form.querySelector('[type="submit"]');
const estado = document.getElementById('estado-prenda');
let guardando = false;
let mensaje = 'Cargando categorías...';

function actualizarFormulario() {
  const conectado = Boolean(obtenerValor('sesion')?.usuario);
  boton.disabled = !conectado || guardando || !categoria.options.length;
  estado.textContent = conectado ? mensaje : 'Inicia sesión para guardar prendas.';
}

async function cargarCategorias() {
  try {
    const categorias = await obtenerTodos('categorias');
    for (const item of categorias) {
      categoria.add(new Option(item.nombre, item.id));
    }
    mensaje = categorias.length ? '' : 'No hay categorías disponibles.';
  } catch {
    mensaje = 'No se pudieron cargar las categorías.';
  }
  actualizarFormulario();
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (boton.disabled || !obtenerValor('sesion')?.usuario) return;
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
  guardando = true;
  mensaje = 'Guardando prenda...';
  actualizarFormulario();
  try {
    prenda.imagen = await new Promise((resolve, reject) => {
      const lector = new FileReader();
      lector.onload = () => resolve(lector.result);
      lector.onerror = reject;
      lector.readAsDataURL(archivo);
    });
    if (!obtenerValor('sesion')?.usuario) return;
    await crear('prendas', prenda);
    form.reset();
    mensaje = 'Prenda guardada.';
  } catch {
    mensaje = 'No se pudo guardar la prenda.';
  } finally {
    guardando = false;
    actualizarFormulario();
  }
});

window.addEventListener('sesionActualizada', actualizarFormulario);
actualizarFormulario();
cargarCategorias();

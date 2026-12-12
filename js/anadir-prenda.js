import { crear, obtenerTodos } from './almacen.js';
import { obtenerSesion } from './sesion.js';

const form = document.querySelector('.formulario-prenda');
const campos = form.elements;
const boton = form.querySelector('[type="submit"]');
const estado = document.querySelector('#estado-prenda');
const tiposImagen = ['image/jpeg', 'image/png', 'image/webp'];
const camposFicha = {
  nombre: campos.tipo_prenda,
  color: campos.color,
  talla: campos.talla,
  marca: campos.marca,
  temporada: campos.temporada
};

try {
  const categorias = await obtenerTodos('categorias');
  for (const categoria of categorias) campos.categoria.add(new Option(categoria.nombre, categoria.id));
  boton.disabled = !categorias.length;
  estado.textContent = categorias.length ? '' : 'No hay categorías disponibles.';
} catch {
  estado.textContent = 'No se pudieron cargar las categorías.';
}

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  if (boton.disabled || !obtenerSesion()) return;

  const prenda = {};
  for (const [propiedad, campo] of Object.entries(camposFicha)) {
    const valor = campo.value.trim();
    if (!valor) {
      estado.textContent = 'Completa todos los datos de la prenda.';
      campo.focus();
      return;
    }
    prenda[propiedad] = valor;
  }

  const archivo = campos.imagen_prenda.files[0];
  if (!archivo || !tiposImagen.includes(archivo.type) || archivo.size > 1024 * 1024) {
    estado.textContent = 'Elige una imagen JPG, PNG o WEBP de hasta 1 MB.';
    campos.imagen_prenda.focus();
    return;
  }

  prenda.descripcion = campos.descripcion.value.trim();
  prenda.categoriaId = Number(campos.categoria.value);
  prenda.favorita = campos.favorita.checked;
  boton.disabled = true;
  estado.textContent = 'Guardando prenda…';
  try {
    prenda.imagen = await new Promise((resolve, reject) => {
      const lector = new FileReader();
      lector.addEventListener('load', () => resolve(lector.result), { once: true });
      lector.addEventListener('error', reject, { once: true });
      lector.readAsDataURL(archivo);
    });
    if (!obtenerSesion()) return;
    await crear('prendas', prenda);
    form.reset();
    estado.textContent = 'Prenda guardada.';
  } catch {
    estado.textContent = 'No se pudo guardar la prenda.';
  } finally {
    boton.disabled = false;
  }
});

import { guardarPrenda, obtenerCategorias } from './estado.js';
import { obtenerSesion } from './sesion.js';

const tiposImagen = ['image/jpeg', 'image/png', 'image/webp'];
const errorImagen = 'Elige una imagen JPG, PNG o WEBP de hasta 1 MB.';

function imagenValida(archivo) {
  return archivo && tiposImagen.includes(archivo.type) && archivo.size <= 1024 * 1024;
}

export async function montar({ principal, signal }) {
  const form = principal.querySelector('.formulario-prenda');
  const campos = form.elements;
  const boton = form.querySelector('[type="submit"]');
  const estado = principal.querySelector('#estado-prenda');
  const campoImagen = campos.imagen_prenda;
  const vistaPrevia = document.createElement('img');
  vistaPrevia.alt = 'Vista previa de la prenda';
  vistaPrevia.width = 160;
  vistaPrevia.hidden = true;
  campoImagen.closest('label').after(vistaPrevia);
  let urlVistaPrevia;
  const camposFicha = {
    nombre: campos.tipo_prenda,
    color: campos.color,
    talla: campos.talla,
    marca: campos.marca,
    temporada: campos.temporada,
    descripcion: campos.descripcion
  };

  function limpiarVistaPrevia() {
    if (urlVistaPrevia) URL.revokeObjectURL(urlVistaPrevia);
    urlVistaPrevia = undefined;
    vistaPrevia.hidden = true;
    vistaPrevia.removeAttribute('src');
  }

  campoImagen.addEventListener('change', () => {
    limpiarVistaPrevia();
    const archivo = campoImagen.files[0];
    if (!archivo) return;
    if (!imagenValida(archivo)) {
      estado.textContent = errorImagen;
      return;
    }
    if (estado.textContent === errorImagen) estado.textContent = '';
    urlVistaPrevia = URL.createObjectURL(archivo);
    vistaPrevia.src = urlVistaPrevia;
    vistaPrevia.hidden = false;
  }, { signal });
  form.addEventListener('reset', limpiarVistaPrevia, { signal });
  signal?.addEventListener('abort', limpiarVistaPrevia, { once: true });

  try {
    const categorias = await obtenerCategorias();
    if (signal?.aborted) return;
    for (const categoria of categorias) campos.categoria.add(new Option(categoria.nombre, categoria.id));
    boton.disabled = !categorias.length;
    estado.textContent = categorias.length ? '' : 'No hay categorías disponibles.';
  } catch {
    if (!signal?.aborted) estado.textContent = 'No se pudieron cargar las categorías.';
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

    const archivo = campoImagen.files[0];
    if (!imagenValida(archivo)) {
      estado.textContent = errorImagen;
      campoImagen.focus();
      return;
    }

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
      if (signal?.aborted || !obtenerSesion()) return;
      await guardarPrenda(prenda);
      if (signal?.aborted) return;
      form.reset();
      estado.textContent = 'Prenda guardada.';
    } catch {
      if (!signal?.aborted) estado.textContent = 'No se pudo guardar la prenda.';
    } finally {
      if (!signal?.aborted) boton.disabled = false;
    }
  }, { signal });
}

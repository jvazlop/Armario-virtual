import { actualizar, borrar, crear, obtenerTodos } from './almacen.js';

let categorias;
const cambiosPrendas = new Set();

export function obtenerCategorias() {
  categorias ??= obtenerTodos('categorias').catch(error => {
    categorias = undefined;
    throw error;
  });
  return categorias;
}

async function registrarCambio(cambio) {
  cambiosPrendas.add(cambio);
  try {
    return await cambio;
  } finally {
    cambiosPrendas.delete(cambio);
  }
}

export function guardarFavorito(id, favorita) {
  return registrarCambio(actualizar('prendas', id, { favorita }));
}

export function guardarPrenda(prenda) {
  return registrarCambio(crear('prendas', prenda));
}

export function borrarPrenda(id) {
  return registrarCambio(borrar('prendas', id));
}

export function esperarCambiosPrendas() {
  return Promise.allSettled(cambiosPrendas);
}

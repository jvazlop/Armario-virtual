import { actualizar, obtenerTodos } from './almacen.js';

let categorias;
const cambiosFavorito = new Set();

export function obtenerCategorias() {
  categorias ??= obtenerTodos('categorias').catch(error => {
    categorias = undefined;
    throw error;
  });
  return categorias;
}

export async function guardarFavorito(id, favorita) {
  const cambio = actualizar('prendas', id, { favorita });
  cambiosFavorito.add(cambio);
  try {
    return await cambio;
  } finally {
    cambiosFavorito.delete(cambio);
  }
}

export function esperarCambiosFavorito() {
  return Promise.allSettled(cambiosFavorito);
}

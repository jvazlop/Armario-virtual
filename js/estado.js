import { actualizar, borrar, crear, obtenerTodos } from './almacen.js';

let categorias;
let cargaCategorias;
const cambiosPrendas = new Set();

async function cargarCategorias(signal) {
  const datos = await obtenerTodos('categorias', undefined, signal);
  if (!Array.isArray(datos)) throw new TypeError('Se esperaba una lista de categorías.');
  return categorias ??= datos;
}

export async function obtenerCategorias(signal) {
  if (categorias) return categorias;
  if (signal) return cargarCategorias(signal);

  cargaCategorias ??= cargarCategorias().finally(() => {
    cargaCategorias = undefined;
  });
  return cargaCategorias;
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

export async function esperarCambiosPrendas(signal) {
  signal?.throwIfAborted();
  const cambios = Promise.allSettled(cambiosPrendas);
  if (!signal || cambiosPrendas.size === 0) return cambios;

  let cancelar;
  const cancelacion = new Promise((_, rechazar) => {
    cancelar = () => rechazar(signal.reason);
    signal.addEventListener('abort', cancelar, { once: true });
  });
  try {
    return await Promise.race([cambios, cancelacion]);
  } finally {
    signal.removeEventListener('abort', cancelar);
  }
}

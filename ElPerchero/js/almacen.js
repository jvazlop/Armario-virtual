import { prendas, categorias } from './datos.js';

const prefijo = 'elperchero_';

function clave(coleccion) {
  return `${prefijo}${coleccion}`;
}

function leer(coleccion) {
  const datos = localStorage.getItem(clave(coleccion));
  return datos ? JSON.parse(datos) : [];
}

function guardar(coleccion, lista) {
  localStorage.setItem(clave(coleccion), JSON.stringify(lista));
}

const mismo = (item, id) => String(item.id) === String(id);

if (!localStorage.getItem(clave('prendas'))) {
  guardar('prendas', prendas);
  guardar('categorias', categorias);
}

function obtenerTodos(coleccion) {
  return leer(coleccion);
}

function obtenerPorId(coleccion, id) {
  return leer(coleccion).find(item => mismo(item, id)) || null;
}

function obtenerPorCampo(coleccion, campo, valor) {
  return leer(coleccion).filter(item => String(item[campo]) === String(valor));
}

function crear(coleccion, dato) {
  const todos = leer(coleccion);
  const nuevo = { id: Date.now().toString(), ...dato };
  todos.push(nuevo);
  guardar(coleccion, todos);
  return nuevo;
}

function actualizar(coleccion, id, dato) {
  const todos = leer(coleccion);
  const index = todos.findIndex(item => mismo(item, id));
  if (index === -1) return null;
  const actualizado = { id: todos[index].id, ...dato };
  todos[index] = actualizado;
  guardar(coleccion, todos);
  return actualizado;
}

function borrar(coleccion, id) {
  const todos = leer(coleccion);
  const filtrados = todos.filter(item => !mismo(item, id));
  if (filtrados.length === todos.length) return false;
  guardar(coleccion, filtrados);
  return true;
}

function guardarValor(claveSimple, valor) {
  localStorage.setItem(clave(claveSimple), JSON.stringify(valor));
}

function obtenerValor(claveSimple) {
  const valor = localStorage.getItem(clave(claveSimple));
  return valor ? JSON.parse(valor) : null;
}

function borrarValor(claveSimple) {
  localStorage.removeItem(clave(claveSimple));
}

export {
  obtenerTodos,
  obtenerPorId,
  obtenerPorCampo,
  crear,
  actualizar,
  borrar,
  guardarValor,
  obtenerValor,
  borrarValor
};
const URL_API = 'http://localhost:3000';

async function pedir(ruta, method, dato) {
  const opciones = { method };
  if (dato !== undefined) {
    opciones.headers = { 'Content-Type': 'application/json' };
    opciones.body = JSON.stringify(dato);
  }
  const respuesta = await fetch(`${URL_API}/${ruta}`, opciones);
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} en ${method} ${ruta}`);
  }
  if (respuesta.status !== 204) return respuesta.json();
}

export async function obtenerTodos(coleccion, parametros) {
  const consulta = new URLSearchParams(parametros).toString();
  return await pedir(consulta ? `${coleccion}?${consulta}` : coleccion, 'GET');
}

export async function obtenerPorId(coleccion, id) {
  return await pedir(`${coleccion}/${encodeURIComponent(id)}`, 'GET');
}

export async function crear(coleccion, dato) {
  return await pedir(coleccion, 'POST', dato);
}

export async function actualizar(coleccion, id, dato) {
  return await pedir(`${coleccion}/${encodeURIComponent(id)}`, 'PATCH', dato);
}

export async function borrar(coleccion, id) {
  await pedir(`${coleccion}/${encodeURIComponent(id)}`, 'DELETE');
}

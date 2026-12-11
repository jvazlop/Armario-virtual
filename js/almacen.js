async function pedir(ruta, method, dato, signal) {
  const opciones = { method, signal };
  if (dato !== undefined) {
    opciones.headers = { 'Content-Type': 'application/json' };
    opciones.body = JSON.stringify(dato);
  }
  const respuesta = await fetch(`./${ruta}`, opciones);
  if (!respuesta.ok) {
    const error = new Error(`Error ${respuesta.status} en ${method} ${ruta}`);
    error.status = respuesta.status;
    throw error;
  }
  if (respuesta.status !== 204) return respuesta.json();
}

export async function obtenerTodos(coleccion, parametros, signal) {
  const consulta = new URLSearchParams(parametros).toString();
  return await pedir(consulta ? `${coleccion}?${consulta}` : coleccion, 'GET', undefined, signal);
}

export async function obtenerPorId(coleccion, id, signal) {
  return await pedir(`${coleccion}/${encodeURIComponent(id)}`, 'GET', undefined, signal);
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

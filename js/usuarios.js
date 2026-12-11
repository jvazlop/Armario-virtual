import { obtenerTodos, borrar } from './almacen.js';
import { obtenerSesion, borrarSesion } from './sesion.js';

export async function montar({ principal, signal, enlace = url => url, navegar }) {
  const tabla = principal.querySelector('#lista-usuarios');
  const cuerpo = tabla.tBodies[0];
  const estado = principal.querySelector('#estado-usuarios');

  async function renderizarUsuarios() {
    try {
      const usuarios = await obtenerTodos('usuarios');
      if (signal?.aborted) return;
      cuerpo.replaceChildren();
      for (const usuario of usuarios) {
        const fila = cuerpo.insertRow();
        fila.insertCell().textContent = usuario.usuario || 'Sin nombre';
        fila.insertCell().textContent = usuario.correo || 'Sin correo';
        fila.insertCell().textContent = usuario.fechaNacimiento || '—';
        const acciones = fila.insertCell();
        const editar = document.createElement('a');
        editar.className = 'c-button c-button--ghost';
        editar.href = enlace(`registro.html?id=${encodeURIComponent(usuario.id)}`);
        editar.textContent = 'Editar';
        const eliminar = document.createElement('button');
        eliminar.type = 'button';
        eliminar.className = 'c-button c-button--ghost';
        eliminar.dataset.id = usuario.id;
        eliminar.textContent = 'Borrar';
        acciones.append(editar, ' ', eliminar);
      }
      tabla.hidden = !usuarios.length;
      estado.textContent = usuarios.length ? '' : 'No hay usuarios registrados.';
    } catch {
      if (!signal?.aborted) estado.textContent = 'No se pudieron cargar los usuarios.';
    }
  }

  cuerpo.addEventListener('click', async evento => {
    const boton = evento.target.closest('button[data-id]');
    if (!boton || boton.disabled || !confirm('¿Estás seguro de que quieres borrar este usuario?')) return;
    const id = boton.dataset.id;
    boton.disabled = true;
    estado.textContent = 'Borrando usuario…';
    try {
      await borrar('usuarios', id);
      if (String(obtenerSesion()?.id) === id) {
        borrarSesion();
        if (signal?.aborted) window.dispatchEvent(new Event('sesion:borrada'));
        else navegar('login.html');
        return;
      }
      if (signal?.aborted) return;
      boton.closest('tr').remove();
      tabla.hidden = !cuerpo.rows.length;
      estado.textContent = tabla.hidden ? 'No hay usuarios registrados.' : 'Usuario borrado.';
    } catch {
      if (signal?.aborted) return;
      estado.textContent = 'No se pudo borrar el usuario.';
      boton.disabled = false;
    }
  }, { signal });

  await renderizarUsuarios();
}

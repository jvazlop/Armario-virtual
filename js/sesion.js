const CLAVE = 'elperchero_sesion';

export function obtenerSesion() {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(CLAVE) ?? localStorage.getItem(CLAVE));
    if (['number', 'string'].includes(typeof sesion?.id) && sesion.usuario && sesion.correo) return sesion;
  } catch {
    // Un valor antiguo o dañado no inicia una sesión.
  }
  return null;
}

export function guardarSesion({ id, usuario, correo }, recordar = false) {
  const datos = JSON.stringify({ id, usuario, correo });
  if (recordar) {
    localStorage.setItem(CLAVE, datos);
    sessionStorage.removeItem(CLAVE);
  } else {
    sessionStorage.setItem(CLAVE, datos);
    localStorage.removeItem(CLAVE);
  }
}

export function actualizarSesion(usuario) {
  guardarSesion(usuario, localStorage.getItem(CLAVE) !== null);
}

export function borrarSesion() {
  sessionStorage.removeItem(CLAVE);
  localStorage.removeItem(CLAVE);
}

export function cerrarSesion() {
  borrarSesion();
  location.replace('login.html');
}

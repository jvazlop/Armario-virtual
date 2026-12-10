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

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE);
  localStorage.removeItem(CLAVE);
  location.replace('login.html');
}

export async function resumirContrasena(contrasena) {
  const bytes = new TextEncoder().encode(contrasena);
  const resumen = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(resumen), byte => byte.toString(16).padStart(2, '0')).join('');
}

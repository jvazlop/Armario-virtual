import { borrarSesion, obtenerSesion } from './sesion.js';

export function montar({ principal, signal, navegar }) {
  const sesion = obtenerSesion();
  principal.querySelector('#nombre-perfil').textContent = sesion.usuario;
  principal.querySelector('#correo-perfil').textContent = sesion.correo;
  principal.querySelector('#avatar-perfil').textContent = sesion.usuario.slice(0, 2).toUpperCase();
  principal.querySelector('.opcion-cerrar-sesion').addEventListener('click', evento => {
    evento.preventDefault();
    borrarSesion();
    navegar('login.html');
  }, { signal });
}

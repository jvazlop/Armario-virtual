import { borrarSesion, obtenerSesion } from './sesion.js';
import { montarSelectorTema } from './tema.js';

export function montar({ principal, signal, navegar }) {
  const sesion = obtenerSesion();
  principal.querySelector('#nombre-perfil').textContent = sesion.usuario;
  principal.querySelector('#correo-perfil').textContent = sesion.correo;
  principal.querySelector('#avatar-perfil').textContent = sesion.usuario.slice(0, 2).toUpperCase();
  const configuracion = principal.querySelector('#configuracion-perfil');
  principal.querySelector('#abrir-configuracion').addEventListener('click', () => configuracion.showModal(), { signal });
  montarSelectorTema(configuracion.querySelector('#tema-perfil'), signal);
  principal.querySelector('.opcion-cerrar-sesion').addEventListener('click', evento => {
    evento.preventDefault();
    borrarSesion();
    navegar('login.html');
  }, { signal });
}

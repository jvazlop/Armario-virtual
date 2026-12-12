import { obtenerSesion, cerrarSesion } from './sesion.js';
import './tema.js';

const entrada = location.pathname.endsWith('/');
const pagina = location.pathname.split('/').pop() || 'index.html';
const parametros = new URLSearchParams(location.search);
const gestionUsuarios = pagina === 'registro.html' && (parametros.has('id') || parametros.has('gestion'));
const publica = ['login.html', 'registro.html', 'bienvenida.html'].includes(pagina) && !gestionUsuarios;

function comprobarAcceso() {
  const sesion = obtenerSesion();
  if (!publica && !sesion) {
    document.documentElement.dataset.acceso = 'privado';
    location.replace(entrada ? 'bienvenida.html' : 'login.html');
    return false;
  }
  if (pagina === 'login.html' && sesion) {
    location.replace('index.html');
    return false;
  }
  return true;
}

if (comprobarAcceso()) {
  if (gestionUsuarios) {
    document.body.classList.add('o-layout');
    document.querySelector('.c-sidebar').hidden = false;
    const principal = document.querySelector('main');
    principal.classList.replace('c-acceso', 'o-layout__main');
    principal.classList.add('o-container', 'o-container--narrow', 'c-acceso--gestion');
  }
  delete document.documentElement.dataset.acceso;
  window.addEventListener('pageshow', comprobarAcceso);
  window.addEventListener('storage', comprobarAcceso);

  const menu = document.querySelector('.c-sidebar__list');
  if (menu && (!publica || obtenerSesion())) menu.hidden = false;
  const favoritos = menu?.querySelector('a[href="favoritos.html"]');
  if (favoritos) {
    const item = document.createElement('li');
    item.innerHTML = '<a class="c-sidebar__link" href="anadir-prenda.html"><span class="c-icon c-icon--add"></span>Añadir</a>';
    if (pagina === 'anadir-prenda.html') item.firstElementChild.classList.add('c-sidebar__link--actual');
    favoritos.closest('li').after(item);
  }
  const modulos = {
    'login.html': () => import('./login-form.js'),
    'registro.html': () => import('./registro.js'),
    'armario.html': () => import('./armario.js'),
    'favoritos.html': () => import('./armario.js'),
    'anadir-prenda.html': () => import('./anadir-prenda.js'),
    'prendaespecifica.html': () => import('./detalle.js'),
    'usuarios.html': () => import('./usuarios.js'),
    'ayuda-soporte.html': () => import('./contacto.js')
  };
  await modulos[pagina]?.();

  if (pagina === 'perfil.html') {
    const sesion = obtenerSesion();
    document.querySelector('#nombre-perfil').textContent = sesion.usuario;
    document.querySelector('#correo-perfil').textContent = sesion.correo;
    document.querySelector('#avatar-perfil').textContent = sesion.usuario.slice(0, 2).toUpperCase();
    document.querySelector('.opcion-cerrar-sesion').addEventListener('click', cerrarSesion);
    const configuracion = document.querySelector('#configuracion-perfil');
    document.querySelector('#abrir-configuracion').addEventListener('click', () => configuracion.showModal());
  }
}

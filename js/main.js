import { obtenerSesion } from './sesion.js';
import { Router } from './router.js';
import { prepararGestion, prepararMenu } from './layout.js';
import { esGestionUsuarios } from './rutas.js';
import './tema.js';

const entrada = location.pathname.endsWith('/');
const pagina = location.pathname.split('/').pop() || 'index.html';
const parametros = new URLSearchParams(location.search);
const gestionUsuarios = pagina === 'registro.html' && esGestionUsuarios(parametros);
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

if (document.documentElement.hasAttribute('data-spa')) {
  new Router().iniciar();
} else if (comprobarAcceso()) {
  if (gestionUsuarios) {
    prepararGestion(document.body);
  }
  delete document.documentElement.dataset.acceso;
  window.addEventListener('pageshow', comprobarAcceso);
  window.addEventListener('storage', comprobarAcceso);

  const menu = document.querySelector('.c-sidebar__list');
  if (menu && (!publica || obtenerSesion())) menu.hidden = false;
  prepararMenu(document.body, pagina);
  const modulos = {
    'login.html': () => import('./login-form.js'),
    'perfil.html': () => import('./perfil.js'),
    'registro.html': () => import('./registro.js'),
    'armario.html': () => import('./armario.js'),
    'favoritos.html': () => import('./armario.js'),
    'anadir-prenda.html': () => import('./anadir-prenda.js'),
    'prendaespecifica.html': () => import('./detalle.js'),
    'usuarios.html': () => import('./usuarios.js'),
    'chatbot.html': () => import('./chatbot.js'),
    'ayuda-soporte.html': () => import('./contacto.js')
  };
  const controlador = await modulos[pagina]?.();
  await controlador?.montar?.({
    principal: document.querySelector('body > main'),
    parametros,
    modo: pagina === 'favoritos.html' ? 'favoritos' : undefined,
    navegar: enlace => location.replace(enlace)
  });
}

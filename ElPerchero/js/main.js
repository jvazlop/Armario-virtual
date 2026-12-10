import { marcarNavActivo } from './ui.js';
import { obtenerValor } from './sesion.js';

function mostrarSesion() {
  const menu = document.querySelector('.menu ul');
  if (!menu) return;

  const perfil = menu.querySelector('a[href="perfil.html"]');
  if (!perfil) return;

  function actualizar() {
    const nombrePerfil = document.getElementById('nombre-perfil');
    const correoPerfil = document.getElementById('correo-perfil');
    const sesion = obtenerValor('sesion');
    if (nombrePerfil) nombrePerfil.textContent = sesion?.usuario || 'Sin sesión';
    if (correoPerfil) correoPerfil.textContent = sesion?.usuario ? sesion.correo : '—';
  }

  window.addEventListener('sesionActualizada', actualizar);
  actualizar();
}

export function initNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  marcarNavActivo(path);
}
export function initPagina() {
  initNav();
  mostrarSesion();

  document.querySelectorAll('.pestana:not(.pestana-activa)').forEach(boton => {
    boton.addEventListener('click', () => {
      window.location.href = `${boton.dataset.pestana}.html`;
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach(ancla => {
    ancla.addEventListener('click', (e) => {
      const targetId = ancla.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', initPagina);

export default {
  initNav,
  initPagina
};

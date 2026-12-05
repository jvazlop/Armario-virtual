import { marcarNavActivo } from './ui.js';
import { obtenerValor, borrarValor } from './sesion.js';

function mostrarSesion() {
  const cabecera = document.querySelector('.logo');
  if (!cabecera) return;
  const estado = document.createElement('div');
  cabecera.append(estado);

  function actualizar() {
    const sesion = obtenerValor('sesion');
    estado.replaceChildren();
    const usuario = sesion?.usuario;
    if (usuario) {
      const nombre = document.createElement('p');
      nombre.textContent = usuario;
      const salir = document.createElement('button');
      salir.type = 'button';
      salir.textContent = 'Cerrar sesión';
      salir.addEventListener('click', () => borrarValor('sesion'));
      estado.append(nombre, salir);
    } else {
      const enlace = document.createElement('a');
      enlace.href = 'login.html';
      enlace.textContent = 'Iniciar sesión';
      estado.append(enlace);
    }

    const nombrePerfil = document.getElementById('nombre-perfil');
    const correoPerfil = document.getElementById('correo-perfil');
    if (nombrePerfil) nombrePerfil.textContent = usuario || 'Sin sesión';
    if (correoPerfil) correoPerfil.textContent = usuario ? sesion.correo : '—';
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

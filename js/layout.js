export function prepararGestion(principal) {
  principal.classList.replace('c-acceso', 'o-layout__main');
  principal.classList.add('o-container', 'o-container--narrow', 'c-acceso--gestion');
}

export function mostrarPantalla(pantalla, ruta) {
  const lateral = document.querySelector('body > .c-sidebar');
  document.body.className = pantalla.clases;
  document.title = pantalla.titulo;
  lateral.hidden = !pantalla.clases.split(/\s+/).includes('o-layout');

  for (const enlace of lateral.querySelectorAll('.c-sidebar__link')) {
    const actual = enlace.hash === `#${ruta}`;
    enlace.classList.toggle('c-sidebar__link--actual', actual);
    if (actual) enlace.setAttribute('aria-current', 'page');
    else enlace.removeAttribute('aria-current');
  }

  const { principal } = pantalla;
  document.querySelector('body > main').replaceWith(principal);
  delete document.documentElement.dataset.acceso;
  principal.tabIndex = -1;
  principal.focus();
}

export function prepararGestion(cuerpo) {
  cuerpo.classList.add('o-layout');
  cuerpo.querySelector('.c-sidebar').hidden = false;
  const principal = cuerpo.querySelector('main');
  principal.classList.replace('c-acceso', 'o-layout__main');
  principal.classList.add('o-container', 'o-container--narrow', 'c-acceso--gestion');
}

export function prepararMenu(cuerpo, archivo) {
  const menu = cuerpo.querySelector('.c-sidebar__list');
  const favoritos = menu?.querySelector('a[href="favoritos.html"]');
  if (!favoritos || menu.querySelector('a[href="anadir-prenda.html"]')) return;

  const item = document.createElement('li');
  item.innerHTML = '<a class="c-sidebar__link" href="anadir-prenda.html"><span class="c-icon c-icon--add"></span>Añadir</a>';
  if (archivo === 'anadir-prenda.html') item.firstElementChild.classList.add('c-sidebar__link--actual');
  favoritos.closest('li').after(item);
}

export function prepararNoEncontrada(cuerpo, conSesion) {
  cuerpo.classList.toggle('o-layout', conSesion);
  cuerpo.classList.toggle('c-navegacion-movil', conSesion);
  cuerpo.querySelector('main').classList.toggle('c-navegacion-movil__contenido', conSesion);
  for (const elemento of cuerpo.querySelectorAll('[data-con-sesion]')) {
    elemento.hidden = !conSesion;
  }
  cuerpo.querySelector('[data-sin-sesion]').hidden = conSesion;
}

export function mostrarPantalla({ cuerpo, titulo }) {
  document.body.className = cuerpo.className;
  document.title = titulo;
  document.body.replaceChildren(...cuerpo.children);
  delete document.documentElement.dataset.acceso;

  const principal = document.querySelector('body > main');
  principal.tabIndex = -1;
  principal.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  return principal;
}

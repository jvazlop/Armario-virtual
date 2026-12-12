const clave = 'elperchero_tema';
const raiz = document.documentElement;
const selector = document.querySelector('#tema-perfil');
const opciones = ['claro', 'oscuro'];

function aplicarTema(tema) {
  if (opciones.includes(tema)) {
    raiz.dataset.tema = tema;
  } else {
    delete raiz.dataset.tema;
  }
  if (selector) selector.value = raiz.dataset.tema ?? 'sistema';
}

aplicarTema(localStorage.getItem(clave));

selector?.addEventListener('change', () => {
  aplicarTema(selector.value);
  if (raiz.dataset.tema) {
    localStorage.setItem(clave, raiz.dataset.tema);
  } else {
    localStorage.removeItem(clave);
  }
});

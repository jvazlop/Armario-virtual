const clave = 'elperchero_tema';
const raiz = document.documentElement;
const opciones = ['claro', 'oscuro'];

function aplicarTema(tema) {
  if (opciones.includes(tema)) {
    raiz.dataset.tema = tema;
  } else {
    delete raiz.dataset.tema;
  }
}

aplicarTema(localStorage.getItem(clave));

export function montarSelectorTema(selector, signal) {
  selector.value = raiz.dataset.tema ?? 'sistema';
  selector.addEventListener('change', () => {
    aplicarTema(selector.value);
    if (raiz.dataset.tema) {
      localStorage.setItem(clave, raiz.dataset.tema);
    } else {
      localStorage.removeItem(clave);
    }
  }, { signal });
}

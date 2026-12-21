{
  const raiz = document.documentElement;
  const panel = document.querySelector('.c-arranque');
  const plazo = 8000;

  if (panel && raiz.dataset.arranque === 'pendiente') {
    panel.style.setProperty('--duracion-arranque', `${plazo}ms`);
    raiz.dataset.arranque = 'cargando';

    window.setTimeout(() => {
      if (raiz.dataset.arranque === 'cargando') raiz.dataset.arranque = 'fallo';
    }, plazo);

    panel.querySelector('[data-reintentar-arranque]').addEventListener('click', evento => {
      evento.preventDefault();
      location.reload();
    });
  }
}

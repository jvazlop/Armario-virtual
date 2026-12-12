export function mostrarImagen(contenedor, prenda, clase) {
  if (!prenda.imagen) return;
  const imagen = document.createElement('img');
  imagen.className = clase;
  imagen.alt = prenda.nombre;
  imagen.loading = 'lazy';
  imagen.addEventListener('error', () => { imagen.hidden = true; }, { once: true });
  imagen.src = prenda.imagen;
  contenedor.prepend(imagen);
  contenedor.classList.add('c-imagen-prenda');
}

function crearTarjetaPrenda(prenda, categoria, enlazar) {
  const item = document.createElement('li');
  item.innerHTML = `
    <article class="c-card c-card--enlazable">
      <figure class="c-card__media c-card__placeholder"><figcaption>Imagen pendiente</figcaption></figure>
      <footer class="c-card__body">
        <p class="c-card__meta"></p>
        <h3 class="c-card__title"><a></a></h3>
        <label class="c-favorito c-favorito--compacto">
          <input class="c-favorito__input" type="checkbox">
          <span class="c-favorito__texto"></span>
          <span class="c-favorito__sin-marcar">☆</span>
          <span class="c-favorito__marcada">★</span>
        </label>
      </footer>
    </article>`;
  const enlace = item.querySelector('a');
  enlace.href = enlazar(`prendaespecifica.html?id=${encodeURIComponent(prenda.id)}`);
  enlace.textContent = prenda.nombre;
  item.querySelector('.c-card__meta').textContent = categoria?.nombre ?? 'Sin categoría';
  const propiedades = [prenda.color, prenda.talla && prenda.talla !== '-' ? `Talla ${prenda.talla}` : '']
    .filter(valor => valor && valor !== '-');
  if (propiedades.length) {
    const meta = document.createElement('p');
    meta.className = 'c-card__propiedades';
    meta.textContent = propiedades.join(' · ');
    item.querySelector('footer').append(meta);
  }
  const favorito = item.querySelector('input');
  favorito.dataset.id = prenda.id;
  favorito.checked = prenda.favorita;
  item.querySelector('.c-favorito__texto').textContent = `Favorito: ${prenda.nombre}`;
  mostrarImagen(item.querySelector('figure'), prenda, 'c-card__foto');
  return item;
}

export function renderizarListadoPrendas(contenedor, prendas, categorias, pendientes, enlazar = url => url) {
  const porId = new Map(categorias.map(categoria => [String(categoria.id), categoria]));
  contenedor.replaceChildren(...prendas.map(prenda => {
    const tarjeta = crearTarjetaPrenda(prenda, porId.get(String(prenda.categoriaId)), enlazar);
    tarjeta.querySelector('input').disabled = pendientes.has(String(prenda.id));
    return tarjeta;
  }));
}

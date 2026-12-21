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

function nombresCategorias(categorias = []) {
  return new Map(categorias.map(categoria => [String(categoria.id), categoria.nombre]));
}

function mostrarCategoria(elemento, nombres) {
  const nombre = nombres.get(elemento.dataset.categoriaId);
  elemento.textContent = nombre ?? '';
  elemento.hidden = !nombre;
}

export function actualizarCategoriasPrendas(contenedor, categorias) {
  const nombres = nombresCategorias(categorias);
  for (const elemento of contenedor.querySelectorAll('.c-card__meta')) {
    mostrarCategoria(elemento, nombres);
  }
}

function crearTarjetaPrenda(prenda, nombres, enlazar) {
  const item = document.createElement('li');
  item.innerHTML = `
    <article class="c-card c-card--enlazable">
      <figure class="c-card__media c-card__placeholder"><figcaption>Imagen pendiente</figcaption></figure>
      <footer class="c-card__body">
        <p class="c-card__meta" hidden></p>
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
  const categoria = item.querySelector('.c-card__meta');
  if (prenda.categoriaId !== undefined && prenda.categoriaId !== null) {
    categoria.dataset.categoriaId = prenda.categoriaId;
  }
  mostrarCategoria(categoria, nombres);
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
  const nombres = nombresCategorias(categorias);
  contenedor.replaceChildren(...prendas.map(prenda => {
    const tarjeta = crearTarjetaPrenda(prenda, nombres, enlazar);
    tarjeta.querySelector('input').disabled = pendientes.has(String(prenda.id));
    return tarjeta;
  }));
}

export const rutas = {
  '/': { archivo: 'index.html', privada: true },
  '/bienvenida': { archivo: 'bienvenida.html', privada: false },
  '/chatbot': { archivo: 'chatbot.html', privada: true }
};

export function adaptarEnlaces(contenedor) {
  for (const enlace of contenedor.querySelectorAll('a[href]')) {
    const url = new URL(enlace.getAttribute('href'), location.href);
    if (url.origin !== location.origin || url.search || url.hash || enlace.hasAttribute('download')) continue;

    const ruta = Object.entries(rutas).find(([, { archivo }]) => url.pathname === `/${archivo}`);
    if (ruta) enlace.href = `#${ruta[0]}`;
  }
}

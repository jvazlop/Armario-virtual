export const rutas = {
  '/': { archivo: 'index.html', privada: true },
  '/bienvenida': { archivo: 'bienvenida.html', privada: false },
  '/login': { archivo: 'login.html', privada: false, soloInvitados: true, cargar: () => import('./login-form.js') },
  '/perfil': { archivo: 'perfil.html', privada: true, cargar: () => import('./perfil.js') },
  '/chatbot': { archivo: 'chatbot.html', privada: true }
};

export function enlaceSpa(enlace) {
  const url = new URL(enlace, location.href);
  if (url.origin !== location.origin || url.search || url.hash) return null;

  const ruta = Object.entries(rutas).find(([, { archivo }]) => url.pathname === `/${archivo}`);
  return ruta ? `#${ruta[0]}` : null;
}

export function adaptarEnlaces(contenedor) {
  for (const enlace of contenedor.querySelectorAll('a[href]')) {
    if (enlace.hasAttribute('download')) continue;
    const hash = enlaceSpa(enlace.getAttribute('href'));
    if (hash) enlace.href = hash;
  }
}

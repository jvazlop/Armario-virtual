export const rutas = {
  '/': { archivo: 'index.html', privada: true },
  '/bienvenida': { archivo: 'bienvenida.html', privada: false },
  '/login': { archivo: 'login.html', privada: false, soloInvitados: true, cargar: () => import('./login-form.js') },
  '/perfil': { archivo: 'perfil.html', privada: true, cargar: () => import('./perfil.js') },
  '/registro': { archivo: 'registro.html', privada: false, cargar: () => import('./registro.js') },
  '/usuarios': { archivo: 'usuarios.html', privada: true, cargar: () => import('./usuarios.js') },
  '/chatbot': { archivo: 'chatbot.html', privada: true }
};

export function esGestionUsuarios(parametros) {
  return parametros.has('id') || parametros.has('gestion');
}

export function resolverRuta(ruta) {
  const [camino, consulta] = ruta.split('?', 2);
  if (!Object.hasOwn(rutas, camino)) return null;

  const parametros = new URLSearchParams(consulta);
  const gestion = camino === '/registro' && esGestionUsuarios(parametros);
  return { ...rutas[camino], parametros, gestion, privada: gestion || rutas[camino].privada };
}

export function enlaceSpa(enlace) {
  const url = new URL(enlace, location.href);
  if (url.origin !== location.origin || url.hash) return null;
  if (url.search && url.pathname !== '/registro.html') return null;

  const ruta = Object.entries(rutas).find(([, { archivo }]) => url.pathname === `/${archivo}`);
  return ruta ? `#${ruta[0]}${url.search}` : null;
}

export function adaptarEnlaces(contenedor) {
  for (const enlace of contenedor.querySelectorAll('a[href]')) {
    if (enlace.hasAttribute('download')) continue;
    const hash = enlaceSpa(enlace.getAttribute('href'));
    if (hash) enlace.href = hash;
  }
}

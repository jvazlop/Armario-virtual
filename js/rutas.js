export const rutas = {
  '/': { archivo: 'index.html', privada: true },
  '/bienvenida': { archivo: 'bienvenida.html', privada: false },
  '/login': { archivo: 'login.html', privada: false, soloInvitados: true, cargar: () => import('./login-form.js') },
  '/perfil': { archivo: 'perfil.html', privada: true, cargar: () => import('./perfil.js') },
  '/registro': { archivo: 'registro.html', privada: false, cargar: () => import('./registro.js') },
  '/usuarios': { archivo: 'usuarios.html', privada: true, cargar: () => import('./usuarios.js') },
  '/armario': { archivo: 'armario.html', privada: true, cargar: () => import('./armario.js') },
  '/favoritos': { archivo: 'favoritos.html', privada: true, modo: 'favoritos', cargar: () => import('./armario.js') },
  '/anadir-prenda': { archivo: 'anadir-prenda.html', privada: true, cargar: () => import('./anadir-prenda.js') },
  '/prendas': { archivo: 'prendaespecifica.html', privada: true, cargar: () => import('./detalle.js') },
  '/ayuda-soporte': { archivo: 'ayuda-soporte.html', privada: true, cargar: () => import('./contacto.js') },
  '/componentes': { archivo: 'componentes.html', privada: true },
  '/chatbot': { archivo: 'chatbot.html', privada: true, cargar: () => import('./chatbot.js') }
};

export function esGestionUsuarios(parametros) {
  return parametros.has('id') || parametros.has('gestion');
}

export function resolverRuta(ruta) {
  const [trayecto, consulta] = ruta.split('?', 2);
  const ficha = /^\/prendas\/([^/]+)$/.exec(trayecto);
  const camino = ficha ? '/prendas' : trayecto;
  if (!Object.hasOwn(rutas, camino)) return null;

  const parametros = new URLSearchParams(consulta);
  if (ficha) {
    try {
      parametros.set('id', decodeURIComponent(ficha[1]));
    } catch {
      return null;
    }
  }
  const gestion = camino === '/registro' && esGestionUsuarios(parametros);
  return { ...rutas[camino], parametros, gestion, privada: gestion || rutas[camino].privada };
}

export function enlaceLogin(enlace, destino) {
  const consulta = new URLSearchParams({ volver: destino });
  return `${enlace}?${consulta}`;
}

export function destinoTrasLogin(parametros) {
  const destino = parametros.get('volver');
  if (!destino || destino.startsWith('//')) return null;
  if (!destino.startsWith('/') && !destino.startsWith('#/')) return null;

  let url;
  try {
    url = new URL(destino, location.href);
  } catch {
    return null;
  }
  if (url.origin !== location.origin) return null;

  const { pathname, search, hash } = url;
  if (pathname === '/' || pathname === '/index.html') {
    if (hash && !resolverRuta(hash.slice(1))?.privada) return null;
  } else {
    const ruta = Object.values(rutas).find(item => `/${item.archivo}` === pathname);
    const gestion = pathname === '/registro.html' && esGestionUsuarios(url.searchParams);
    if (!ruta?.privada && !gestion) return null;
  }

  return destino.startsWith('#') ? hash : `${pathname}${search}${hash}`;
}

export function enlaceSpa(enlace) {
  const url = new URL(enlace, location.href);
  if (url.origin !== location.origin || url.hash) return null;
  if (url.pathname === '/prendaespecifica.html') {
    const id = url.searchParams.get('id');
    return id ? `#/prendas/${encodeURIComponent(id)}` : `#/prendas${url.search}`;
  }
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

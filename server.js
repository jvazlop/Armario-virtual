import { fileURLToPath } from 'node:url';
import jsonServer from 'json-server';
import { configurarUsuarios } from './server/usuarios.js';
import { configurarChat } from './server/chat.js';

const raiz = fileURLToPath(new URL('.', import.meta.url));
const app = jsonServer.create();
const api = jsonServer.router(`${raiz}db.json`);
const puerto = Number(process.env.PORT || 3000);
const host = '0.0.0.0';

app.disable('x-powered-by');
app.enable('case sensitive routing');
app.enable('strict routing');
app.set('query parser', 'simple');

const archivosPublicos = [
  '/', '/index.html', '/bienvenida.html', '/login.html', '/registro.html',
  '/armario.html', '/favoritos.html', '/anadir-prenda.html', '/prendaespecifica.html',
  '/perfil.html', '/usuarios.html', '/ayuda-soporte.html', '/chatbot.html',
  '/componentes.html', '/404.html', '/ayuda.txt', '/css/main.css', '/css/main.css.map',
  '/img/icons/LICENSE-bootstrap.txt', '/img/icons/LICENSE-tabler.txt',
  /^\/js\/[a-z-]+\.js$/,
  /^\/img\/(?:icons\/|prendas\/)?[a-z0-9-]+\.(?:png|jpe?g|webp|svg)$/,
  '/fonts/jacques-francois.woff2', '/fonts/itim.woff2',
  '/fonts/OFL-jacques-francois.txt', '/fonts/OFL-itim.txt'
];

app.get(archivosPublicos, (req, res) => {
  const archivo = req.path === '/' ? 'index.html' : req.path.slice(1);
  res.sendFile(archivo, { root: raiz });
});

api.render = (_req, res) => res.json(res.locals.data);
configurarUsuarios(app, api.db, jsonServer.bodyParser);
configurarChat(app, api.db, jsonServer.bodyParser);

// Exponer solo las colecciones de la demo. JSON Server también incluye /db y relaciones.
app.all(/^\/(?:prendas|categorias|mensajes)(?:\/[^/]+)?\/?$/, (req, res, next) => {
  if ('_embed' in req.query || '_expand' in req.query || req.get('X-HTTP-Method-Override')) {
    return res.status(400).json({ error: 'Petición no admitida.' });
  }
  res.set('Cache-Control', 'no-store');

  // JSON Server 0.17 envía la traza de sus excepciones en la respuesta.
  const enviar = res.send;
  res.send = function (contenido) {
    return enviar.call(this, this.statusCode >= 500 ? 'Error interno del servidor.' : contenido);
  };
  next();
}, api);

app.use((req, res) => {
  const lectura = req.method === 'GET' || req.method === 'HEAD';
  const rutaTecnica = /^\/(?:api|prendas|categorias|mensajes|usuarios|sesion|css|js|img|fonts)(?:\/|$)/i.test(req.path);
  if (lectura && !rutaTecnica) {
    res.vary('Accept');
    if (req.accepts('html') && req.get('Accept')?.includes('text/html')) {
      return res.status(404).sendFile('404.html', { root: raiz });
    }
  }
  res.sendStatus(404);
});
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const codigo = error.status >= 400 && error.status < 500 ? error.status : 500;
  res.sendStatus(codigo);
});

app.listen(puerto, host, () => {
  console.log(`ElPerchero escucha en http://${host}:${puerto}`);
});

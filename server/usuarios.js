import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { validarEmail, validarFechaNacimiento, validarPassword } from '../js/validacion.js';
import { abrirSesionChat, cerrarSesionChat } from './sesion-chat.js';

const derivarClave = promisify(scrypt);

function camposPublicos(origen) {
  const campos = {};
  for (const campo of ['usuario', 'correo', 'fechaNacimiento']) {
    if (typeof origen[campo] === 'string') campos[campo] = origen[campo];
  }
  for (const campo of ['terminos', 'notificaciones']) {
    if (typeof origen[campo] === 'boolean') campos[campo] = origen[campo];
  }
  return campos;
}

function usuarioPublico(usuario) {
  return { id: usuario.id, ...camposPublicos(usuario) };
}

async function verificarContrasena(usuario, contrasena) {
  const resumen = usuario.contrasenaHash;
  if (/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(resumen)) {
    const [sal, clave] = resumen.split(':');
    return timingSafeEqual(await derivarClave(contrasena, sal, 64), Buffer.from(clave, 'hex'));
  }
  // Las copias locales anteriores pueden conservar cuentas sin sal o en texto plano.
  if (resumen) return resumen === createHash('sha256').update(contrasena).digest('hex');
  return usuario.contrasena === contrasena;
}

export function configurarUsuarios(app, db, bodyParser) {
  app.use(['/usuarios', '/sesion'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, bodyParser);

  app.get('/usuarios', (req, res) => {
    const filtros = Object.entries(req.query);
    if (filtros.some(([campo, valor]) => !['usuario', 'correo'].includes(campo) || typeof valor !== 'string')) {
      return res.status(400).json({ error: 'Filtro de usuarios no admitido.' });
    }
    const usuarios = db.get('usuarios').filter(persona =>
      filtros.every(([campo, valor]) => persona[campo] === valor)
    ).value();
    return res.json(usuarios.map(usuarioPublico));
  });

  app.get('/usuarios/:id', (req, res) => {
    const usuario = db.get('usuarios').getById(req.params.id).value();
    return usuario ? res.json(usuarioPublico(usuario)) : res.sendStatus(404);
  });

  async function guardarUsuario(req, res, next) {
    try {
      const id = req.params.id;
      const datos = camposPublicos(req.body);
      const usuarios = db.get('usuarios');
      if (id !== undefined && !usuarios.getById(id).value()) return res.sendStatus(404);

      if (datos.usuario !== undefined) datos.usuario = datos.usuario.trim();
      if (datos.correo !== undefined) datos.correo = datos.correo.trim();
      if ((id === undefined || datos.usuario !== undefined) &&
        (!datos.usuario || datos.usuario.length < 3 || datos.usuario.length > 30)) {
        return res.status(400).json({ error: 'Usa entre 3 y 30 caracteres en el nombre de usuario.' });
      }
      if ((id === undefined || datos.correo !== undefined) && validarEmail(datos.correo)) {
        return res.status(400).json({ error: 'Introduce un correo electrónico válido.' });
      }
      if (id === undefined || Object.hasOwn(req.body, 'fechaNacimiento')) {
        const errorFecha = validarFechaNacimiento(req.body.fechaNacimiento);
        if (errorFecha) return res.status(400).json({ error: errorFecha });
      }

      if (id === undefined) {
        const { contrasena } = req.body;
        if (typeof contrasena !== 'string' || validarPassword(contrasena)) {
          return res.status(400).json({ error: 'La contraseña no cumple los requisitos.' });
        }
        const sal = randomBytes(16).toString('hex');
        const clave = await derivarClave(contrasena, sal, 64);
        datos.contrasenaHash = `${sal}:${clave.toString('hex')}`;
      }

      // Comprobar duplicados después de derivar la clave para no alternar dos altas.
      const duplicado = usuarios.some(persona => String(persona.id) !== id &&
        ((datos.usuario && persona.usuario === datos.usuario) ||
          (datos.correo && persona.correo === datos.correo))).value();
      if (duplicado) return res.status(409).json({ error: 'El usuario o correo ya está en uso.' });

      if (id !== undefined) return res.json(usuarioPublico(usuarios.updateById(id, datos).write()));

      const usuario = usuarios.insert(datos).write();
      return res.location(`/usuarios/${encodeURIComponent(usuario.id)}`).status(201).json(usuarioPublico(usuario));
    } catch (error) {
      return next(error);
    }
  }

  app.post('/usuarios', guardarUsuario);
  app.patch('/usuarios/:id', guardarUsuario);
  app.delete('/usuarios/:id', (req, res) => {
    const usuario = db.get('usuarios').removeById(req.params.id).write();
    return res.sendStatus(usuario ? 204 : 404);
  });

  app.post('/sesion', async (req, res, next) => {
    try {
      const { identificador, contrasena, recordar } = req.body;
      if (typeof identificador !== 'string' || typeof contrasena !== 'string') return res.sendStatus(400);

      const usuarios = db.get('usuarios')
        .filter(persona => persona.usuario === identificador || persona.correo === identificador).value();
      for (const usuario of usuarios) {
        if (await verificarContrasena(usuario, contrasena)) {
          const { id, usuario: nombre, correo } = usuario;
          abrirSesionChat(req, res, id, recordar === true);
          return res.json({ id, usuario: nombre, correo });
        }
      }
      return res.sendStatus(401);
    } catch (error) {
      return next(error);
    }
  });

  app.delete('/sesion', cerrarSesionChat);
}

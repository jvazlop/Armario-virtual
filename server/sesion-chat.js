import { randomBytes } from 'node:crypto';

const nombreCookie = 'elperchero_chat';
const sesiones = new Map();
const duracion = 8 * 60 * 60 * 1000;

function tokenSesion(req) {
  return /(?:^|;\s*)elperchero_chat=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie ?? '')?.[1];
}

export function abrirSesionChat(req, res, usuarioId, recordar) {
  const ahora = Date.now();
  for (const [token, sesion] of sesiones) {
    if (sesion.expira <= ahora) sesiones.delete(token);
  }
  sesiones.delete(tokenSesion(req));

  const token = randomBytes(32).toString('hex');
  const vigencia = recordar ? 7 * 24 * 60 * 60 * 1000 : duracion;
  sesiones.set(token, { usuarioId, expira: ahora + vigencia });
  res.cookie(nombreCookie, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: Boolean(process.env.RENDER) || req.secure,
    ...(recordar ? { maxAge: vigencia } : {})
  });
}

export function obtenerUsuarioChat(req) {
  const token = tokenSesion(req);
  const sesion = sesiones.get(token);
  if (!sesion || sesion.expira <= Date.now()) {
    sesiones.delete(token);
    return null;
  }
  return sesion.usuarioId;
}

export function cerrarSesionChat(req, res) {
  sesiones.delete(tokenSesion(req));
  res.clearCookie(nombreCookie, {
    httpOnly: true,
    sameSite: 'strict',
    secure: Boolean(process.env.RENDER) || req.secure
  });
  return res.sendStatus(204);
}

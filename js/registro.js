import { obtenerTodos, obtenerPorId, crear, actualizar } from './almacen.js';
import { obtenerSesion, guardarSesion, actualizarSesion, resumirContrasena } from './sesion.js';
import {
  validarRequerido, validarEmail, validarPassword, validarRepetirPassword,
  validarFechaNacimiento, validarCheckbox
} from './validacion.js';

const form = document.querySelector('#form-registro');
const grupo = form.querySelector('fieldset');
const boton = form.querySelector('[type="submit"]');
const estado = document.createElement('output');
grupo.after(estado);

const parametros = new URLSearchParams(location.search);
const edicion = parametros.has('id');
const id = parametros.get('id');
const gestion = edicion || parametros.has('gestion');
const campos = form.elements;

const reglas = [
  [campos.usuario, campo => validarRequerido(campo.value)
    || (campo.value.trim().length < 3 || campo.value.trim().length > 30 ? 'Usa entre 3 y 30 caracteres.' : null)],
  [campos.correo, campo => validarEmail(campo.value)],
  [campos.contrasena, campo => validarPassword(campo.value)],
  [form.querySelector('#repetir-contrasena'), campo => validarRepetirPassword(campo.value, campos.contrasena.value)],
  [campos['fecha-nacimiento'], campo => validarFechaNacimiento(campo.value)],
  [campos.terminos, campo => validarCheckbox(campo.checked)]
];

function mostrarError(campo, mensaje) {
  campo.dataset.tocado = 'true';
  campo.setCustomValidity(mensaje || '');
  document.getElementById(`error-${campo.id}`).textContent = mensaje || '';
}

function validar([campo, regla]) {
  const error = regla(campo);
  mostrarError(campo, error);
  return !error;
}

if (gestion) {
  document.querySelector('#navegacion-acceso').hidden = true;
  document.querySelector('#enlace-login').hidden = true;
  document.querySelector('#enlace-usuarios').hidden = false;
  document.querySelector('h1').textContent = edicion ? 'Editar usuario' : 'Registrar usuario';
}

if (edicion) {
  const contrasenas = reglas.splice(2, 2);
  for (const [campo] of contrasenas) {
    campo.required = false;
    campo.closest('.c-campo').hidden = true;
  }
  boton.textContent = 'Guardar cambios';
  estado.textContent = 'Cargando usuario…';
  try {
    const usuario = await obtenerPorId('usuarios', id);
    campos.usuario.value = usuario.usuario ?? '';
    campos.correo.value = usuario.correo ?? '';
    campos['fecha-nacimiento'].value = usuario.fechaNacimiento ?? '';
    campos.terminos.checked = usuario.terminos === true;
    campos.notificaciones.checked = usuario.notificaciones === true;
    estado.textContent = '';
    grupo.disabled = false;
  } catch {
    estado.textContent = 'No se pudo cargar el usuario.';
  }
} else {
  grupo.disabled = false;
}

for (const regla of reglas) {
  const [campo] = regla;
  campo.addEventListener('blur', () => validar(regla));
  campo.addEventListener('input', () => {
    if (campo.dataset.tocado) validar(regla);
  });
}
if (!edicion) {
  campos.contrasena.addEventListener('input', () => {
    const confirmacion = reglas[3];
    if (confirmacion[0].dataset.tocado) validar(confirmacion);
  });
}

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  if (boton.disabled || grupo.disabled) return;
  const invalidos = reglas.filter(regla => !validar(regla));
  if (invalidos.length) {
    invalidos[0][0].focus();
    return;
  }

  const dato = {
    usuario: campos.usuario.value.trim(),
    correo: campos.correo.value.trim(),
    fechaNacimiento: campos['fecha-nacimiento'].value,
    terminos: campos.terminos.checked,
    notificaciones: campos.notificaciones.checked
  };
  boton.disabled = true;
  estado.textContent = 'Guardando…';
  try {
    const duplicados = await Promise.all([
      obtenerTodos('usuarios', { usuario: dato.usuario }),
      obtenerTodos('usuarios', { correo: dato.correo })
    ]);
    const duplicado = duplicados.findIndex(lista => lista.some(persona => String(persona.id) !== id));
    if (duplicado !== -1) {
      const campo = duplicado === 0 ? campos.usuario : campos.correo;
      mostrarError(campo, 'Ya está en uso.');
      campo.focus();
      estado.textContent = 'Revisa los datos del usuario.';
      return;
    }

    if (!edicion) dato.contrasenaHash = await resumirContrasena(campos.contrasena.value);
    const usuario = edicion ? await actualizar('usuarios', id, dato) : await crear('usuarios', dato);
    if (edicion && String(obtenerSesion()?.id) === id) actualizarSesion(usuario);
    if (!gestion) guardarSesion(usuario);
    location.replace(gestion ? 'usuarios.html' : 'index.html');
  } catch {
    estado.textContent = 'No se pudo guardar el usuario.';
  } finally {
    boton.disabled = false;
  }
});

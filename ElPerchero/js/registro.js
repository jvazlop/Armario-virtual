import { obtenerPorId, crear, actualizar } from './almacen.js';
import { obtenerValor, guardarValor } from './sesion.js';
import { validarRequerido, validarEmail, validarPassword, validarRepetirPassword, validarFechaNacimiento, validarCheckbox } from './validacion.js';

const form = document.getElementById('form-registro');
const boton = form.querySelector('[type="submit"]');
const estado = document.createElement('p');
estado.setAttribute('role', 'status');
boton.after(estado);

const campos = {
  usuario: document.getElementById('usuario'),
  correo: document.getElementById('correo'),
  contrasena: document.getElementById('contrasena'),
  repetirContrasena: document.getElementById('repetir-contrasena'),
  fechaNacimiento: document.getElementById('fecha-nacimiento'),
  terminos: document.getElementById('terminos'),
  notificaciones: document.getElementById('notificaciones')
};

let modoEdicion = false;
let idEditando = null;

async function init() {
  const urlParams = new URLSearchParams(window.location.search);
  const idDesdeURL = urlParams.get('id');
  form.addEventListener('submit', manejarSubmit);

  if (idDesdeURL) {
    modoEdicion = true;
    idEditando = idDesdeURL;
    for (const campo of [campos.contrasena, campos.repetirContrasena]) {
      campo.required = false;
      campo.closest('.campo-grupo').style.display = 'none';
    }
    boton.textContent = 'Guardar cambios';
    boton.disabled = true;
    estado.textContent = 'Cargando usuario...';
    try {
      const usuario = await obtenerPorId('usuarios', idDesdeURL);
      campos.usuario.value = usuario.usuario || '';
      campos.correo.value = usuario.correo || '';
      campos.fechaNacimiento.value = usuario.fechaNacimiento || '';
      campos.terminos.checked = usuario.terminos === true;
      campos.notificaciones.checked = usuario.notificaciones === true;
      estado.textContent = '';
      boton.disabled = false;
    } catch {
      estado.textContent = 'No se pudo cargar el usuario.';
      return;
    }
  }

  Object.values(campos).forEach(campo => {
    campo.addEventListener('blur', () => validarCampo(campo));
    campo.addEventListener('input', () => {
      if (campo.dataset.tocado === 'true') {
        validarCampo(campo);
      }
    });
  });

  campos.contrasena.addEventListener('input', () => {
    if (campos.repetirContrasena.dataset.tocado === 'true') {
      validarCampo(campos.repetirContrasena);
    }
  });

}

function validarCampo(campo) {
  campo.dataset.tocado = 'true';
  const valor = campo.type === 'checkbox' ? campo.checked : campo.value;
  let error = null;

  switch (campo.id) {
  case 'usuario':
    error = validarRequerido(valor);
    break;
  case 'correo':
    error = validarEmail(valor);
    break;
  case 'contrasena':
    if (!modoEdicion) {
      error = validarPassword(valor);
    }
    break;
  case 'repetir-contrasena':
    if (!modoEdicion) {
      error = validarRepetirPassword(valor, campos.contrasena.value);
    }
    break;
  case 'fecha-nacimiento':
    error = validarFechaNacimiento(valor);
    break;
  case 'terminos':
    error = validarCheckbox(valor);
    break;
  }

  mostrarError(campo.id, error);
  return !error;
}

function mostrarError(idCampo, mensaje) {
  const campo = document.getElementById(idCampo);
  const errorElem = document.getElementById(`error-${idCampo}`);
  if (!errorElem) return;

  if (mensaje) {
    campo?.classList.add('error');
    campo?.setAttribute('aria-invalid', 'true');
    errorElem.textContent = mensaje;
    campo?.setAttribute('aria-describedby', errorElem.id);
  } else {
    campo?.classList.remove('error');
    campo?.setAttribute('aria-invalid', 'false');
    errorElem.textContent = '';
  }
}

function validarTodo() {
  let esValido = true;
  let primerCampoConError = null;

  const checks = [
    { id: 'usuario', fn: () => validarCampo(campos.usuario) },
    { id: 'correo', fn: () => validarCampo(campos.correo) },
    { id: 'contrasena', fn: () => {
      if (!modoEdicion) return validarCampo(campos.contrasena);
      return true;
    } },
    { id: 'repetir-contrasena', fn: () => {
      if (!modoEdicion) return validarCampo(campos.repetirContrasena);
      return true;
    } },
    { id: 'fecha-nacimiento', fn: () => validarCampo(campos.fechaNacimiento) },
    { id: 'terminos', fn: () => validarCampo(campos.terminos) }
  ];

  checks.forEach(({ id, fn }) => {
    const valido = fn();
    if (!valido) {
      esValido = false;
      if (!primerCampoConError) primerCampoConError = document.getElementById(id);
    }
  });

  return { esValido, primerCampoConError };
}

async function manejarSubmit(e) {
  e.preventDefault();
  if (boton.disabled) return;

  const { esValido, primerCampoConError } = validarTodo();

  if (!esValido) {
    primerCampoConError.focus();
    return;
  }

  const dato = {
    usuario: campos.usuario.value.trim(),
    correo: campos.correo.value.trim(),
    fechaNacimiento: campos.fechaNacimiento.value,
    terminos: campos.terminos.checked,
    notificaciones: campos.notificaciones.checked
  };
  if (!modoEdicion && campos.contrasena.value) {
    dato.contrasena = campos.contrasena.value;
  }

  boton.disabled = true;
  estado.textContent = 'Guardando...';
  try {
    if (modoEdicion) {
      await actualizar('usuarios', idEditando, dato);
    } else {
      await crear('usuarios', dato);
    }
  } catch {
    estado.textContent = 'No se pudo guardar el usuario.';
    return;
  } finally {
    boton.disabled = false;
  }
  estado.textContent = 'Usuario guardado.';

  if (modoEdicion) {
    const sesion = obtenerValor('sesion');
    if (sesion && String(sesion.id) === idEditando) {
      guardarValor('sesion', { id: sesion.id, usuario: dato.usuario, correo: dato.correo });
    }
    window.location.href = 'usuarios.html';
    return;
  }

  form.reset();
  campos.terminos.checked = false;
  campos.notificaciones.checked = false;
  modoEdicion = false;
  idEditando = null;
  window.history.replaceState({}, document.title, window.location.pathname);

  window.dispatchEvent(new Event('usuariosActualizados'));
}

init();

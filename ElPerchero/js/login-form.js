import { obtenerTodos } from './almacen.js';
import { guardarValor, obtenerValor } from './sesion.js';
import { validarRequerido } from './validacion.js';

const form = document.getElementById('form-login');
const campos = [form.elements.usuario, form.elements.contrasena];
const boton = form.querySelector('[type="submit"]');
const estado = document.getElementById('estado-login');

function validarCampo(campo) {
  const error = validarRequerido(campo.value);
  campo.setAttribute('aria-invalid', String(Boolean(error)));
  campo.classList.toggle('error', Boolean(error));
  const mensajeError = document.getElementById(`error-${campo.name}-login`);
  if (mensajeError) mensajeError.textContent = error || '';
  return !error;
}

for (const campo of campos) {
  campo.addEventListener('blur', () => validarCampo(campo));
  campo.addEventListener('input', () => validarCampo(campo));
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (boton.disabled) return;
  const invalidos = campos.filter(campo => !validarCampo(campo));
  if (invalidos.length) {
    invalidos[0].focus();
    return;
  }

  const nombre = form.elements.usuario.value.trim();
  const contrasena = form.elements.contrasena.value;
  boton.disabled = true;
  estado.textContent = 'Comprobando usuario...';
  try {
    const usuarios = await obtenerTodos('usuarios', { usuario: nombre });
    const usuario = usuarios.find(item => item.contrasena === contrasena);
    if (!usuario) {
      estado.textContent = 'El nombre de usuario o la contraseña no son correctos.';
      return;
    }
    guardarValor('sesion', { id: usuario.id, usuario: usuario.usuario, correo: usuario.correo });
    form.reset();
    estado.textContent = 'Sesión iniciada.';
    window.location.href = 'index.html';
  } catch {
    estado.textContent = 'No se pudo conectar con la API.';
  } finally {
    boton.disabled = false;
  }
});

function mostrarEstadoSesion() {
  const conectado = Boolean(obtenerValor('sesion')?.usuario);
  form.hidden = conectado;
  boton.disabled = false;
  document.getElementById('ir-al-armario').hidden = !conectado;
  estado.textContent = conectado ? 'Sesión iniciada.' : '';
}

window.addEventListener('sesionActualizada', mostrarEstadoSesion);
mostrarEstadoSesion();

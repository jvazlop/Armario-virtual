import { crear } from './almacen.js';
import { guardarSesion } from './sesion.js';
import { validarRequerido } from './validacion.js';

const form = document.querySelector('#form-login');
const campos = [form.elements.identificador, form.elements.contrasena];
const boton = form.querySelector('[type="submit"]');
const estado = document.querySelector('#estado-login');

function validarCampo(campo) {
  const error = validarRequerido(campo.value);
  campo.dataset.tocado = 'true';
  campo.setCustomValidity(error || '');
  document.querySelector(`#error-login-${campo.name}`).textContent = error || '';
  return !error;
}

for (const campo of campos) {
  campo.addEventListener('blur', () => validarCampo(campo));
  campo.addEventListener('input', () => validarCampo(campo));
}

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  if (boton.disabled) return;
  const invalidos = campos.filter(campo => !validarCampo(campo));
  if (invalidos.length) {
    invalidos[0].focus();
    return;
  }

  const identificador = form.elements.identificador.value.trim();
  const contrasena = form.elements.contrasena.value;
  boton.disabled = true;
  estado.textContent = 'Comprobando usuario…';
  try {
    const usuario = await crear('sesion', { identificador, contrasena });
    guardarSesion(usuario, form.elements.recordarme.checked);
    location.replace('index.html');
  } catch (error) {
    estado.textContent = error.status === 401
      ? 'El usuario, correo o contraseña no son correctos.'
      : 'No se pudo iniciar sesión. Comprueba que la API de demostración está activa.';
  } finally {
    boton.disabled = false;
  }
});

boton.disabled = false;

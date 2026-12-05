import { obtenerTodos } from './almacen.js';
import { guardarValor, obtenerValor } from './sesion.js';
import { validarRequerido, validarEmail } from './validacion.js';

const form = document.getElementById('form-login');
const campos = [form.elements.usuario, form.elements.correo];
const boton = form.querySelector('[type="submit"]');
const estado = document.getElementById('estado-login');

function validarCampo(campo) {
  const error = campo.name === 'correo' ? validarEmail(campo.value) : validarRequerido(campo.value);
  campo.setAttribute('aria-invalid', String(Boolean(error)));
  campo.classList.toggle('error', Boolean(error));
  document.getElementById(`error-${campo.id}`).textContent = error || '';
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

  const parametros = new URLSearchParams({
    usuario: form.elements.usuario.value.trim(),
    correo: form.elements.correo.value.trim()
  });
  boton.disabled = true;
  estado.textContent = 'Comprobando usuario...';
  try {
    const [usuario] = await obtenerTodos('usuarios', parametros);
    if (!usuario) {
      estado.textContent = 'No hay ningún usuario con ese nombre y correo.';
      return;
    }
    guardarValor('sesion', { id: usuario.id, usuario: usuario.usuario, correo: usuario.correo });
    form.reset();
  } catch {
    estado.textContent = 'No se pudo conectar con la API.';
  } finally {
    boton.disabled = Boolean(obtenerValor('sesion')?.usuario);
  }
});

function mostrarEstadoSesion() {
  const conectado = Boolean(obtenerValor('sesion')?.usuario);
  form.hidden = conectado;
  boton.disabled = conectado;
  document.getElementById('ir-al-armario').hidden = !conectado;
  estado.textContent = conectado ? 'Sesión iniciada.' : '';
}

window.addEventListener('sesionActualizada', mostrarEstadoSesion);
mostrarEstadoSesion();

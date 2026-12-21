import { crear } from './almacen.js';
import { destinoTrasLogin } from './rutas.js';
import { guardarSesion } from './sesion.js';
import { validarRequerido } from './validacion.js';

export function montar({ principal, parametros, signal, navegar }) {
  const form = principal.querySelector('#form-login');
  const campos = [form.elements.identificador, form.elements.contrasena];
  const boton = form.querySelector('[type="submit"]');
  const estado = principal.querySelector('#estado-login');

  function validarCampo(campo) {
    const error = validarRequerido(campo.value);
    campo.dataset.tocado = 'true';
    campo.setCustomValidity(error || '');
    principal.querySelector(`#error-login-${campo.name}`).textContent = error || '';
    return !error;
  }

  for (const campo of campos) {
    campo.addEventListener('blur', () => validarCampo(campo), { signal });
    campo.addEventListener('input', () => validarCampo(campo), { signal });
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
      const usuario = await crear('sesion', { identificador, contrasena, recordar: form.elements.recordarme.checked });
      if (signal?.aborted) return;
      guardarSesion(usuario, form.elements.recordarme.checked);
      navegar(destinoTrasLogin(parametros) ?? 'index.html');
    } catch (error) {
      estado.textContent = error.status === 401
        ? 'El usuario, correo o contraseña no son correctos.'
        : 'No se pudo iniciar sesión. Comprueba que la API de demostración está activa.';
    } finally {
      boton.disabled = false;
    }
  }, { signal });

  boton.disabled = false;
}

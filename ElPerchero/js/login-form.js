import { validarLogin } from './auth.js';
import { guardarValor } from './almacen.js';

const form = document.getElementById('form-login');
if (form) {
  form.addEventListener('submit', (e) => {
    const { esValido, primerCampoConError } = validarLogin(form);
    if (!esValido) {
      e.preventDefault();
      primerCampoConError.focus();
    } else {
      e.preventDefault();
      guardarValor('sesion', true);
      window.location.href = 'index.html';
    }
  });
}

import { obtenerTodos, obtenerPorId, crear, actualizar } from './almacen.js';
import { obtenerSesion, guardarSesion, actualizarSesion } from './sesion.js';
import { esGestionUsuarios } from './rutas.js';
import {
  validarRequerido, validarEmail, validarPassword, validarRepetirPassword,
  validarFechaNacimiento, validarCheckbox
} from './validacion.js';

export async function montar({ principal, parametros, signal, navegar }) {
  const form = principal.querySelector('#form-registro');
  const grupo = form.querySelector('fieldset');
  const boton = form.querySelector('[type="submit"]');
  const estado = document.createElement('output');
  grupo.after(estado);

  const edicion = parametros.has('id');
  const id = parametros.get('id');
  const gestion = esGestionUsuarios(parametros);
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
    principal.querySelector(`#error-${campo.id}`).textContent = mensaje || '';
  }

  function validar([campo, regla]) {
    const error = regla(campo);
    mostrarError(campo, error);
    return !error;
  }

  if (gestion) {
    principal.querySelector('#navegacion-acceso').hidden = true;
    principal.querySelector('#enlace-login').hidden = true;
    principal.querySelector('#enlace-usuarios').hidden = false;
    principal.querySelector('h1').textContent = edicion ? 'Editar usuario' : 'Registrar usuario';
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
      if (signal?.aborted) return;
      campos.usuario.value = usuario.usuario ?? '';
      campos.correo.value = usuario.correo ?? '';
      campos['fecha-nacimiento'].value = usuario.fechaNacimiento ?? '';
      campos.terminos.checked = usuario.terminos === true;
      campos.notificaciones.checked = usuario.notificaciones === true;
      estado.textContent = '';
      grupo.disabled = false;
    } catch {
      if (signal?.aborted) return;
      estado.textContent = 'No se pudo cargar el usuario.';
    }
  } else {
    grupo.disabled = false;
  }

  for (const regla of reglas) {
    const [campo] = regla;
    campo.addEventListener('blur', () => validar(regla), { signal });
    campo.addEventListener('input', () => {
      if (campo.dataset.tocado) validar(regla);
    }, { signal });
  }
  if (!edicion) {
    campos.contrasena.addEventListener('input', () => {
      const confirmacion = reglas[3];
      if (confirmacion[0].dataset.tocado) validar(confirmacion);
    }, { signal });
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
      if (signal?.aborted) return;
      const duplicado = duplicados.findIndex(lista => lista.some(persona => String(persona.id) !== id));
      if (duplicado !== -1) {
        const campo = duplicado === 0 ? campos.usuario : campos.correo;
        mostrarError(campo, 'Ya está en uso.');
        campo.focus();
        estado.textContent = 'Revisa los datos del usuario.';
        return;
      }

      if (!edicion) dato.contrasena = campos.contrasena.value;
      const usuario = edicion ? await actualizar('usuarios', id, dato) : await crear('usuarios', dato);
      if (edicion && String(obtenerSesion()?.id) === id) actualizarSesion(usuario);
      if (signal?.aborted) return;
      if (!gestion) {
        try {
          const sesion = await crear('sesion', { identificador: dato.correo, contrasena: dato.contrasena });
          if (signal?.aborted) return;
          guardarSesion(sesion);
        } catch {
          if (!signal?.aborted) navegar('login.html');
          return;
        }
      }
      navegar(gestion ? 'usuarios.html' : 'index.html');
    } catch {
      if (!signal?.aborted) estado.textContent = 'No se pudo guardar el usuario.';
    } finally {
      boton.disabled = false;
    }
  }, { signal });
}

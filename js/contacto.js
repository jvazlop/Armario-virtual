import { obtenerTodos, crear, borrar } from './almacen.js';
import { validarRequerido, validarEmail, validarTelefono, validarLongitudMensaje } from './validacion.js';

const form = document.getElementById('form-contacto');
const listaMensajes = document.getElementById('lista-mensajes');
const boton = form.querySelector('[type="submit"]');
const estado = document.createElement('output');
boton.after(estado);
const estadoLista = document.createElement('output');
listaMensajes.before(estadoLista);

const campos = {
  nombre: document.getElementById('nombre-contacto'),
  correo: document.getElementById('correo-contacto'),
  telefono: document.getElementById('telefono-contacto'),
  motivo: document.getElementById('motivo-contacto'),
  llamar: document.getElementById('llamar-contacto'),
  mensaje: document.getElementById('mensaje-contacto')
};

const errores = {
  nombre: document.getElementById('error-nombre-contacto'),
  correo: document.getElementById('error-correo-contacto'),
  telefono: document.getElementById('error-telefono-contacto'),
  motivo: document.getElementById('error-motivo-contacto'),
  mensaje: document.getElementById('error-mensaje-contacto')
};

const contador = document.getElementById('contador-mensaje');

function init() {
  cargarCookie();
  actualizarContador();

  Object.keys(errores).map(clave => campos[clave]).forEach(campo => {
    campo.addEventListener('change', () => validarCampo(campo, campo.id));
    campo.addEventListener('blur', () => validarCampo(campo, campo.id));
    campo.addEventListener('input', () => {
      if (campo.id === 'mensaje-contacto') actualizarContador();
      if (campo.dataset.tocado === 'true') validarCampo(campo, campo.id);
    });
  });

  campos.llamar.addEventListener('change', () => {
    campos.telefono.required = campos.llamar.checked;
    validarCampo(campos.telefono, 'telefono-contacto');
  });

  form.addEventListener('submit', manejarSubmit);

  renderizarMensajes();
  cargarAyuda();
}

async function cargarAyuda() {
  const ayuda = document.getElementById('texto-ayuda');
  try {
    const respuesta = await fetch('ayuda.txt', { method: 'GET' });
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    ayuda.textContent = await respuesta.text();
  } catch {
    ayuda.textContent = 'No se pudo cargar el texto de ayuda.';
  }
}

function cargarCookie() {
  const nombre = obtenerCookie('contacto_nombre');
  const correo = obtenerCookie('contacto_correo');
  const telefono = obtenerCookie('contacto_telefono');
  if (nombre) campos.nombre.value = nombre;
  if (correo) campos.correo.value = correo;
  if (telefono) campos.telefono.value = telefono;
}

function establecerCookie(nombre, correo, telefono) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + 30);
  document.cookie = `contacto_nombre=${encodeURIComponent(nombre)}; expires=${fecha.toUTCString()}; path=/; SameSite=Lax`;
  document.cookie = `contacto_correo=${encodeURIComponent(correo)}; expires=${fecha.toUTCString()}; path=/; SameSite=Lax`;
  if (telefono) {
    document.cookie = `contacto_telefono=${encodeURIComponent(telefono)}; expires=${fecha.toUTCString()}; path=/; SameSite=Lax`;
  } else {
    document.cookie = 'contacto_telefono=; Max-Age=0; path=/';
  }
}

function obtenerCookie(nombre) {
  const cookies = document.cookie.split('; ');
  for (const c of cookies) {
    const [key, ...valorPartes] = c.split('=');
    if (key === nombre) return decodeURIComponent(valorPartes.join('='));
  }
  return null;
}

function actualizarContador() {
  const longitud = campos.mensaje.value.trim().length;
  contador.textContent = `${longitud} / 500`;
}

function validarCampo(campo, idCampo) {
  campo.dataset.tocado = 'true';
  const valor = campo.value;
  let error = null;

  switch (idCampo) {
  case 'nombre-contacto':
    error = validarRequerido(valor);
    if (!error && valor.trim().length < campo.minLength) {
      error = `Introduce al menos ${campo.minLength} caracteres`;
    }
    break;
  case 'correo-contacto':
    error = validarEmail(valor);
    break;
  case 'telefono-contacto':
    error = validarTelefono(valor);
    if (campos.llamar.checked) error = validarRequerido(valor) || error;
    break;
  case 'motivo-contacto':
    error = validarRequerido(valor);
    break;
  case 'mensaje-contacto':
    error = validarLongitudMensaje(valor, 10, 500);
    break;
  }

  mostrarError(idCampo, error);
  return !error;
}

function mostrarError(idCampo, mensaje) {
  const clave = idACampo[idCampo];
  const campo = document.getElementById(idCampo);
  const errorElem = errores[clave];
  if (!errorElem) return;

  campo.setCustomValidity(mensaje || '');
  errorElem.textContent = mensaje || '';
}

const idACampo = {
  'nombre-contacto': 'nombre',
  'correo-contacto': 'correo',
  'telefono-contacto': 'telefono',
  'motivo-contacto': 'motivo',
  'mensaje-contacto': 'mensaje'
};

function validarTodo() {
  let esValido = true;
  let primerCampoConError = null;

  const checks = [
    { id: 'nombre-contacto', fn: () => validarCampo(campos.nombre, 'nombre-contacto') },
    { id: 'correo-contacto', fn: () => validarCampo(campos.correo, 'correo-contacto') },
    { id: 'telefono-contacto', fn: () => validarCampo(campos.telefono, 'telefono-contacto') },
    { id: 'motivo-contacto', fn: () => validarCampo(campos.motivo, 'motivo-contacto') },
    { id: 'mensaje-contacto', fn: () => validarCampo(campos.mensaje, 'mensaje-contacto') }
  ];

  checks.forEach(({ id, fn }) => {
    const valido = fn();
    if (!valido) {
      esValido = false;
      if (!primerCampoConError) {
        primerCampoConError = document.getElementById(id);
      }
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

  const mensaje = {
    nombre: campos.nombre.value.trim(),
    correo: campos.correo.value.trim(),
    telefono: campos.telefono.value.trim().replace(/[ -]/g, ''),
    motivo: campos.motivo.value,
    llamar: campos.llamar.checked,
    texto: campos.mensaje.value.trim(),
    fecha: new Date().toISOString()
  };

  boton.disabled = true;
  estado.textContent = 'Enviando...';
  try {
    await crear('mensajes', mensaje);
  } catch {
    estado.textContent = 'No se pudo enviar el mensaje.';
    return;
  } finally {
    boton.disabled = false;
  }
  estado.textContent = 'Mensaje enviado.';
  establecerCookie(mensaje.nombre, mensaje.correo, mensaje.telefono);

  form.reset();
  campos.telefono.required = false;
  for (const campo of Object.values(campos)) delete campo.dataset.tocado;
  actualizarContador();
  await renderizarMensajes();

  window.dispatchEvent(new Event('mensajesActualizados'));
}

function crearElementoMensaje(m) {
  const contenedor = document.createElement('article');
  contenedor.className = 'c-formulario-acceso o-stack o-stack--sm';

  const autor = document.createElement('p');
  const nombre = document.createElement('strong');
  nombre.textContent = m.nombre;
  const correo = document.createElement('span');
  correo.textContent = ` (${m.correo})`;
  autor.appendChild(nombre);
  autor.appendChild(correo);
  contenedor.appendChild(autor);

  if (m.motivo) {
    const motivo = document.createElement('p');
    motivo.className = 'motivo';
    motivo.textContent = Array.from(campos.motivo.options).find(opcion => opcion.value === m.motivo)?.text ?? m.motivo;
    contenedor.appendChild(motivo);
  }

  if (m.telefono) {
    const telefono = document.createElement('p');
    telefono.textContent = `Tel: ${m.telefono}`;
    contenedor.appendChild(telefono);
  }

  const texto = document.createElement('p');
  texto.className = 'texto';
  texto.textContent = m.texto;
  contenedor.appendChild(texto);

  const fecha = document.createElement('p');
  fecha.className = 'fecha';
  fecha.textContent = new Date(m.fecha).toLocaleString();
  contenedor.appendChild(fecha);

  const btnBorrar = document.createElement('button');
  btnBorrar.type = 'button';
  btnBorrar.className = 'c-button c-button--ghost';
  btnBorrar.dataset.id = m.id;
  btnBorrar.textContent = 'Borrar';
  contenedor.appendChild(btnBorrar);

  return contenedor;
}

async function renderizarMensajes() {
  estadoLista.textContent = 'Cargando mensajes...';
  let mensajesEnviados;
  try {
    mensajesEnviados = await obtenerTodos('mensajes');
  } catch {
    estadoLista.textContent = 'No se pudieron cargar los mensajes.';
    return;
  }
  estadoLista.textContent = '';
  listaMensajes.innerHTML = '';

  if (!mensajesEnviados.length) {
    const vacio = document.createElement('p');
    vacio.className = 'estado-vacio';
    vacio.textContent = 'No hay mensajes enviados.';
    listaMensajes.appendChild(vacio);
    return;
  }

  mensajesEnviados.forEach(m => {
    listaMensajes.appendChild(crearElementoMensaje(m));
  });
}

async function manejarBorrado(e) {
  const btn = e.target.closest('button[data-id]');
  if (!btn || btn.disabled) return;

  const id = btn.dataset.id;
  if (confirm('¿Estás seguro de que quieres borrar este mensaje?')) {
    btn.disabled = true;
    estadoLista.textContent = 'Borrando mensaje...';
    try {
      await borrar('mensajes', id);
    } catch {
      estadoLista.textContent = 'No se pudo borrar el mensaje.';
      btn.disabled = false;
      return;
    }
    btn.closest('article').remove();
    await renderizarMensajes();
    window.dispatchEvent(new Event('mensajesActualizados'));
  }
}

listaMensajes.addEventListener('click', manejarBorrado);

init();

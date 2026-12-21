import { obtenerTodos, crear, borrar } from './almacen.js';
import { validarRequerido, validarEmail, validarTelefono, validarLongitudMensaje } from './validacion.js';

export function montar({ principal, signal }) {
  const buscar = id => principal.querySelector(`#${id}`);
  const form = buscar('form-contacto');
  const listaMensajes = buscar('lista-mensajes');
  const boton = form.querySelector('[type="submit"]');
  const estado = document.createElement('output');
  boton.after(estado);
  const estadoLista = document.createElement('output');
  listaMensajes.before(estadoLista);

  const campos = {
    nombre: buscar('nombre-contacto'),
    correo: buscar('correo-contacto'),
    telefono: buscar('telefono-contacto'),
    motivo: buscar('motivo-contacto'),
    llamar: buscar('llamar-contacto'),
    mensaje: buscar('mensaje-contacto')
  };

  const errores = {
    nombre: buscar('error-nombre-contacto'),
    correo: buscar('error-correo-contacto'),
    telefono: buscar('error-telefono-contacto'),
    motivo: buscar('error-motivo-contacto'),
    mensaje: buscar('error-mensaje-contacto')
  };

  const contador = buscar('contador-mensaje');
  let ultimaLectura = 0;

  function init() {
    cargarCookie();
    const valorMotivo = sessionStorage.getItem('motivo');
    const motivoDisponible = Array.from(campos.motivo.options).some(
      opcion => opcion.value === valorMotivo
    );
    campos.motivo.value = motivoDisponible ? valorMotivo : '';
    actualizarContador();

    Object.keys(errores).map(clave => campos[clave]).forEach(campo => {
      campo.addEventListener('change', () => {
        if (campo === campos.motivo) {
          sessionStorage.setItem('motivo', campo.value);
        }
        validarCampo(campo, campo.id);
      }, { signal });
      campo.addEventListener('blur', () => {
        const valido = validarCampo(campo, campo.id);
        if (campo === campos.telefono && valido) {
          establecerCookieTelefono(campo.value.trim().replace(/[ -]/g, ''));
        }
      }, { signal });
      campo.addEventListener('input', () => {
        if (campo.id === 'mensaje-contacto') actualizarContador();
        if (campo.dataset.tocado === 'true') validarCampo(campo, campo.id);
      }, { signal });
    });

    campos.llamar.addEventListener('change', () => {
      campos.telefono.required = campos.llamar.checked;
      validarCampo(campos.telefono, 'telefono-contacto');
    }, { signal });

    form.addEventListener('submit', manejarSubmit, { signal });
    window.addEventListener('mensajesActualizados', renderizarMensajes, { signal });

    renderizarMensajes();
    cargarAyuda();
  }

  async function cargarAyuda() {
    const ayuda = buscar('texto-ayuda');
    try {
      const respuesta = await fetch('/ayuda.txt', { signal });
      if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
      const texto = await respuesta.text();
      if (!signal?.aborted) ayuda.textContent = texto;
    } catch {
      if (!signal?.aborted) ayuda.textContent = 'No se pudo cargar el texto de ayuda.';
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
    establecerCookieTelefono(telefono);
  }

  function establecerCookieTelefono(telefono) {
    if (telefono) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() + 30);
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
    const campo = buscar(idCampo);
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
          primerCampoConError = buscar(id);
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
      if (!signal?.aborted) estado.textContent = 'No se pudo enviar el mensaje.';
      return;
    } finally {
      if (!signal?.aborted) boton.disabled = false;
    }
    if (!signal?.aborted) {
      estado.textContent = 'Mensaje enviado.';
      form.reset();
      campos.telefono.required = false;
      for (const campo of Object.values(campos)) delete campo.dataset.tocado;
      actualizarContador();
    }
    establecerCookie(mensaje.nombre, mensaje.correo, mensaje.telefono);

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
    const lectura = ++ultimaLectura;
    estadoLista.textContent = 'Cargando mensajes...';
    try {
      const mensajesEnviados = await obtenerTodos('mensajes', undefined, signal);
      if (signal?.aborted || lectura !== ultimaLectura) return;
      if (!Array.isArray(mensajesEnviados)) {
        throw new TypeError('Se esperaba una lista de mensajes.');
      }

      const contenido = document.createDocumentFragment();
      let mensajesOmitidos = 0;
      for (const mensaje of mensajesEnviados) {
        if (!mensaje || !['number', 'string'].includes(typeof mensaje.id)) {
          mensajesOmitidos++;
          continue;
        }
        contenido.append(crearElementoMensaje(mensaje));
      }

      if (mensajesEnviados.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'estado-vacio';
        vacio.textContent = 'No hay mensajes enviados.';
        contenido.append(vacio);
      }

      listaMensajes.replaceChildren(contenido);
      if (mensajesOmitidos === 0) {
        estadoLista.textContent = '';
      } else {
        estadoLista.textContent = mensajesOmitidos === 1
          ? 'No se pudo mostrar 1 mensaje.'
          : `No se pudieron mostrar ${mensajesOmitidos} mensajes.`;
      }
    } catch {
      if (signal?.aborted || lectura !== ultimaLectura) return;
      listaMensajes.querySelector('.estado-vacio')?.remove();
      estadoLista.textContent = 'No se pudieron cargar los mensajes.';
    }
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
        if (signal?.aborted) return;
        estadoLista.textContent = 'No se pudo borrar el mensaje.';
        btn.disabled = false;
        return;
      }
      if (!signal?.aborted) btn.closest('article').remove();
      window.dispatchEvent(new Event('mensajesActualizados'));
    }
  }

  listaMensajes.addEventListener('click', manejarBorrado, { signal });

  init();
}

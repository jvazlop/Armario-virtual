const claveHistorial = 'elperchero_chat_historial';

function leerHistorial() {
  try {
    const turnos = JSON.parse(sessionStorage.getItem(claveHistorial));
    if (Array.isArray(turnos)) {
      return turnos.slice(-20).filter(turno => typeof turno?.mensaje === 'string' && typeof turno.respuesta === 'string');
    }
  } catch {
    // Un historial dañado no impide iniciar una conversación nueva.
  }
  return [];
}

function añadirMensaje(historial, tipo, texto, autorAsistente) {
  const mensaje = document.createElement('li');
  mensaje.className = `c-mensaje c-mensaje--${tipo}`;
  const lineas = texto.split('\n');
  if (tipo === 'usuario') {
    const parrafo = document.createElement('p');
    const autor = document.createElement('strong');
    parrafo.className = 'c-mensaje__texto';
    autor.textContent = 'Tú: ';
    parrafo.append(autor, texto);
    mensaje.append(parrafo);
  } else {
    mensaje.append(autorAsistente.cloneNode(true));
    if (lineas.length === 1) {
      const parrafo = document.createElement('p');
      parrafo.className = 'c-mensaje__burbuja';
      parrafo.textContent = texto;
      mensaje.append(parrafo);
    } else {
      const prendas = document.createElement('ul');
      prendas.className = 'c-mensaje__burbuja c-mensaje__prendas';
      for (const linea of lineas) {
        const prenda = document.createElement('li');
        prenda.textContent = linea;
        prendas.append(prenda);
      }
      mensaje.append(prendas);
    }
  }
  historial.append(mensaje);
}

export function montar({ principal, signal }) {
  const form = principal.querySelector('#form-chat');
  const campo = form.elements.mensaje;
  const boton = form.querySelector('button');
  const historial = principal.querySelector('#historial-chat');
  const estado = principal.querySelector('#estado-chat');
  const saludo = principal.querySelector('#saludo-chat');
  const autorAsistente = saludo.querySelector('.c-mensaje__autor');
  const inicio = principal.querySelector('#sugerencias-chat');
  const sugerencias = inicio.querySelectorAll('button');
  const turnos = leerHistorial();

  function mostrarTurno({ mensaje, respuesta }) {
    saludo.hidden = true;
    inicio.hidden = true;
    añadirMensaje(historial, 'usuario', mensaje);
    añadirMensaje(historial, 'asistente', respuesta, autorAsistente);
  }

  turnos.forEach(mostrarTurno);

  function bloquear(bloqueado) {
    campo.disabled = bloqueado;
    boton.disabled = bloqueado;
    for (const sugerencia of sugerencias) sugerencia.disabled = bloqueado;
  }

  for (const sugerencia of sugerencias) {
    sugerencia.addEventListener('click', () => {
      campo.value = sugerencia.textContent.trim();
      campo.focus();
    }, { signal });
  }

  form.addEventListener('submit', async evento => {
    evento.preventDefault();
    const mensaje = campo.value.trim();
    if (boton.disabled) return;
    if (!mensaje) {
      estado.textContent = 'Escribe un mensaje antes de enviarlo.';
      campo.focus();
      return;
    }

    bloquear(true);
    estado.textContent = 'Buscando prendas en tu armario…';
    try {
      const resultado = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje,
          historial: turnos.slice(-4).map(turno => ({
            pregunta: turno.mensaje,
            prendas: turno.prendas,
            soloCapa: turno.soloCapa
          }))
        }),
        signal
      });
      const datos = await resultado.json();
      if (!resultado.ok) {
        estado.textContent = datos.error;
        return;
      }

      const turno = { mensaje, respuesta: datos.respuesta, prendas: datos.prendas, soloCapa: datos.soloCapa };
      turnos.push(turno);
      mostrarTurno(turno);
      sessionStorage.setItem(claveHistorial, JSON.stringify(turnos.slice(-20)));
      campo.value = '';
      estado.textContent = '';
    } catch {
      if (!signal?.aborted) estado.textContent = 'No se pudo contactar con el asistente. Inténtalo de nuevo.';
    } finally {
      if (!signal?.aborted) {
        bloquear(false);
        campo.focus();
      }
    }
  }, { signal });

  bloquear(false);
}

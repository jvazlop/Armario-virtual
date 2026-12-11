import { mostrarPantalla, prepararGestion } from './layout.js';
import { adaptarEnlaces, enlaceSpa, resolverRuta } from './rutas.js';
import { obtenerSesion } from './sesion.js';

export class Router {
  #inicio;
  #visita;

  iniciar() {
    adaptarEnlaces(document.querySelector('body > .c-sidebar'));
    this.#inicio = {
      principal: document.querySelector('body > main').cloneNode(true),
      clases: document.body.className,
      titulo: document.title
    };

    window.addEventListener('hashchange', () => this.#resolver());
    window.addEventListener('storage', () => this.#revisarAcceso());
    window.addEventListener('sesion:borrada', () => this.#revisarAcceso());
    window.addEventListener('pageshow', () => this.#revisarAcceso());
    this.#resolver();
  }

  #rutaActual() {
    return location.hash.slice(1) || '/';
  }

  #revisarAcceso() {
    const destino = resolverRuta(this.#rutaActual());
    if (obtenerSesion()) {
      if (destino?.soloInvitados) this.#resolver();
      return;
    }
    if (document.body.classList.contains('o-layout')) {
      document.documentElement.dataset.acceso = 'privado';
    }
    if (destino?.privada) this.#resolver();
  }

  async #resolver() {
    this.#visita?.abort();
    const visita = new AbortController();
    this.#visita = visita;
    const ruta = this.#rutaActual();
    const destino = resolverRuta(ruta);

    if (!obtenerSesion() && document.body.classList.contains('o-layout')) {
      document.documentElement.dataset.acceso = 'privado';
    }

    if (destino?.privada && !obtenerSesion()) {
      document.documentElement.dataset.acceso = 'privado';
      location.replace(ruta === '/' && location.pathname === '/' && !location.hash
        ? '#/bienvenida'
        : '#/login');
      return;
    }

    if (destino?.soloInvitados && obtenerSesion()) {
      location.replace('#/');
      return;
    }

    if (!destino) {
      this.#mostrarError('Página no encontrada', ruta);
      return;
    }

    try {
      const pantalla = ruta === '/'
        ? { ...this.#inicio, principal: this.#inicio.principal.cloneNode(true) }
        : await this.#cargar(destino.archivo, visita.signal);
      const controlador = await destino.cargar?.();
      if (visita.signal.aborted || ruta !== this.#rutaActual()) return;
      if ((destino.privada && !obtenerSesion()) || (destino.soloInvitados && obtenerSesion())) {
        this.#resolver();
        return;
      }

      adaptarEnlaces(pantalla.principal);
      if (destino.gestion) {
        pantalla.clases = 'o-layout';
        prepararGestion(pantalla.principal);
      }
      mostrarPantalla(pantalla, destino.gestion ? '/usuarios' : ruta);
      await controlador?.montar({
        principal: pantalla.principal,
        parametros: destino.parametros,
        modo: destino.modo,
        signal: visita.signal,
        enlace: enlace => enlaceSpa(enlace) ?? enlace,
        navegar: enlace => {
          if (!visita.signal.aborted && ruta === this.#rutaActual()) {
            location.replace(enlaceSpa(enlace) ?? enlace);
          }
        }
      });
    } catch {
      if (!visita.signal.aborted && ruta === this.#rutaActual()) {
        this.#mostrarError('No se pudo cargar la pantalla', ruta, true);
      }
    }
  }

  async #cargar(archivo, signal) {
    const respuesta = await fetch(`/${archivo}`, { signal });
    if (!respuesta.ok) throw new Error(`No se pudo cargar ${archivo}`);

    const pagina = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
    const principal = pagina.querySelector('body > main');
    if (!principal) throw new Error(`Falta el contenido principal de ${archivo}`);

    return { principal, clases: pagina.body.className, titulo: pagina.title };
  }

  #mostrarError(mensaje, ruta, reintentar = false) {
    const principal = document.createElement('main');
    principal.className = 'o-container';
    const titulo = document.createElement('h1');
    titulo.textContent = mensaje;
    principal.append(titulo);

    if (reintentar) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.textContent = 'Reintentar';
      boton.addEventListener('click', () => this.#resolver());
      principal.append(boton);
    }

    const enlace = document.createElement('a');
    enlace.href = obtenerSesion() ? '#/' : '#/bienvenida';
    enlace.textContent = obtenerSesion() ? 'Volver a Inicio' : 'Volver a Bienvenida';
    principal.append(enlace);
    mostrarPantalla({ principal, clases: '', titulo: `ElPerchero - ${mensaje}` }, ruta);
  }
}

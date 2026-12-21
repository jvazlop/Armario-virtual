import { mostrarPantalla, prepararGestion, prepararMenu, prepararNoEncontrada } from './layout.js';
import { adaptarEnlaces, destinoTrasLogin, enlaceLogin, enlaceSpa, resolverRuta } from './rutas.js';
import { obtenerSesion } from './sesion.js';

export class Router {
  #inicio;
  #visita;

  iniciar() {
    this.#inicio = {
      cuerpo: document.body.cloneNode(true),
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
    if (!destino && document.body.classList.contains('c-no-encontrada')) {
      prepararNoEncontrada(document.body, Boolean(obtenerSesion()));
      return;
    }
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
    const archivo = destino?.archivo ?? '404.html';

    if (!obtenerSesion() && document.body.classList.contains('o-layout')) {
      document.documentElement.dataset.acceso = 'privado';
    }

    if (destino?.privada && !obtenerSesion()) {
      document.documentElement.dataset.acceso = 'privado';
      location.replace(ruta === '/' && location.pathname === '/' && !location.hash
        ? '#/bienvenida'
        : enlaceLogin('#/login', `#${ruta}`));
      return;
    }

    if (destino?.soloInvitados && obtenerSesion()) {
      location.replace(destinoTrasLogin(destino.parametros) ?? '#/');
      return;
    }

    try {
      const pantalla = ruta === '/'
        ? { ...this.#inicio, cuerpo: this.#inicio.cuerpo.cloneNode(true) }
        : await this.#cargar(archivo, visita.signal);
      const controlador = await destino?.cargar?.();
      if (visita.signal.aborted || ruta !== this.#rutaActual()) return;
      if ((destino?.privada && !obtenerSesion()) || (destino?.soloInvitados && obtenerSesion())) {
        this.#resolver();
        return;
      }

      if (!destino) {
        prepararNoEncontrada(pantalla.cuerpo, Boolean(obtenerSesion()));
      } else if (destino.gestion) {
        prepararGestion(pantalla.cuerpo);
      }
      prepararMenu(pantalla.cuerpo, archivo);
      adaptarEnlaces(pantalla.cuerpo);
      delete document.documentElement.dataset.arranque;
      const principal = mostrarPantalla(pantalla);
      await controlador?.montar({
        principal,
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
      if (!visita.signal.aborted && ruta === this.#rutaActual() && !document.documentElement.hasAttribute('data-arranque')) {
        this.#mostrarError('No se pudo cargar la pantalla', true);
      }
    }
  }

  async #cargar(archivo, signal) {
    const respuesta = await fetch(archivo, { signal });
    if (!respuesta.ok) throw new Error(`No se pudo cargar ${archivo}`);

    const pagina = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
    if (!pagina.querySelector('body > main')) throw new Error(`Falta el contenido principal de ${archivo}`);

    return { cuerpo: pagina.body, titulo: pagina.title };
  }

  #mostrarError(mensaje, reintentar = false) {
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
    enlace.className = 'c-button c-button--ghost';
    enlace.href = obtenerSesion() ? '#/' : '#/bienvenida';
    enlace.textContent = obtenerSesion() ? 'Volver a Inicio' : 'Volver a Bienvenida';
    principal.append(enlace);
    const cuerpo = document.createElement('body');
    cuerpo.append(principal);
    mostrarPantalla({ cuerpo, titulo: `ElPerchero - ${mensaje}` });
  }
}

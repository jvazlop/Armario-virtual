import { obtenerTodos } from './almacen.js';
import { renderizarListadoPrendas } from './ui.js';

const contenedor = document.getElementById('contenedor-favoritos');
const favoritas = obtenerTodos('prendas').filter(p => p.favorita);

renderizarListadoPrendas(contenedor, favoritas, 'No tienes prendas favoritas guardadas.');
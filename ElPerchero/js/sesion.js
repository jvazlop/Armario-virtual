export function guardarValor(clave, valor) {
  sessionStorage.setItem(`elperchero_${clave}`, JSON.stringify(valor));
  window.dispatchEvent(new Event('sesionActualizada'));
}

export function obtenerValor(clave) {
  return JSON.parse(sessionStorage.getItem(`elperchero_${clave}`));
}

export function borrarValor(clave) {
  sessionStorage.removeItem(`elperchero_${clave}`);
  window.dispatchEvent(new Event('sesionActualizada'));
}

// Funciones comunes del frontend

// Llama a la API y devuelve { estado, datos }
async function api(ruta, metodo = 'GET', cuerpo = null) {
  const opciones = { method: metodo, headers: {} };
  if (cuerpo) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(cuerpo);
  }
  const res = await fetch(ruta, opciones);
  const datos = await res.json();
  return { estado: res.status, datos };
}

// Muestra un mensaje en el recuadro #mensaje
function mostrarMensaje(texto, tipo = 'danger') {
  const caja = document.getElementById('mensaje');
  caja.className = 'alert alert-' + tipo;
  caja.textContent = texto;
}

const modal = new bootstrap.Modal(document.getElementById('modalServicio'));
let servicios = [];

// Crea una celda de texto (textContent evita inyectar HTML)
function celda(texto) {
  const td = document.createElement('td');
  td.textContent = texto == null ? '' : texto;
  return td;
}

async function cargarResumen() {
  const r = await api('/api/servicios/resumen');
  const caja = document.getElementById('resumen');
  caja.innerHTML = '';
  const tarjetas = [['Total de servicios', r.datos.total], ...r.datos.porCategoria.map((c) => [c.categoria, c.cantidad])];
  tarjetas.forEach(([titulo, valor]) => {
    const col = document.createElement('div');
    col.className = 'col-6 col-md-4';
    col.innerHTML = '<div class="card text-center shadow-sm"><div class="card-body">' +
      '<div class="fs-3 fw-bold"></div><div class="small text-muted"></div></div></div>';
    col.querySelector('.fs-3').textContent = valor;
    col.querySelector('.small').textContent = titulo;
    caja.appendChild(col);
  });
}

async function cargarServicios() {
  const r = await api('/api/servicios');
  servicios = r.datos.datos;
  const tbody = document.getElementById('tabla');
  tbody.innerHTML = '';
  servicios.forEach((s) => {
    const tr = document.createElement('tr');
    tr.append(celda(s.nombre), celda(s.categoria), celda(s.precio.toFixed(2)), celda(s.descripcion));
    const acciones = document.createElement('td');
    acciones.className = 'text-end text-nowrap';
    const bEditar = document.createElement('button');
    bEditar.className = 'btn btn-outline-primary btn-sm me-1';
    bEditar.textContent = 'Editar';
    bEditar.onclick = () => abrirFormulario(s);
    const bBorrar = document.createElement('button');
    bBorrar.className = 'btn btn-outline-danger btn-sm';
    bBorrar.textContent = 'Eliminar';
    bBorrar.onclick = () => eliminar(s.id);
    acciones.append(bEditar, bBorrar);
    tr.appendChild(acciones);
    tbody.appendChild(tr);
  });
}

function abrirFormulario(s) {
  document.getElementById('tituloModal').textContent = s ? 'Editar servicio' : 'Nuevo servicio';
  document.getElementById('servId').value = s ? s.id : '';
  document.getElementById('servNombre').value = s ? s.nombre : '';
  document.getElementById('servCategoria').value = s ? s.categoria : document.getElementById('servCategoria').options[0].value;
  document.getElementById('servPrecio').value = s ? s.precio : '';
  document.getElementById('servDescripcion').value = s ? (s.descripcion || '') : '';
  modal.show();
}

async function eliminar(id) {
  if (!confirm('¿Eliminar este servicio?')) return;
  const r = await api('/api/servicios/' + id, 'DELETE');
  if (r.estado === 200) { mostrarMensaje('Servicio eliminado', 'success'); recargar(); }
  else mostrarMensaje(r.datos.mensaje);
}

function recargar() { cargarServicios(); cargarResumen(); }

document.getElementById('btnNuevo').onclick = () => abrirFormulario(null);

document.getElementById('formServicio').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('servId').value;
  const cuerpo = {
    nombre: document.getElementById('servNombre').value,
    categoria: document.getElementById('servCategoria').value,
    precio: document.getElementById('servPrecio').value,
    descripcion: document.getElementById('servDescripcion').value
  };
  const r = id ? await api('/api/servicios/' + id, 'PUT', cuerpo) : await api('/api/servicios', 'POST', cuerpo);
  if (r.estado === 200 || r.estado === 201) {
    modal.hide();
    mostrarMensaje(id ? 'Servicio actualizado' : 'Servicio creado', 'success');
    recargar();
  } else {
    modal.hide();
    mostrarMensaje(r.datos.mensaje);
  }
});

document.getElementById('btnSalir').onclick = async () => {
  await api('/api/logout', 'POST');
  location.href = 'index.html';
};

// Inicio: exige sesion y carga datos
(async () => {
  const me = await api('/api/me');
  if (me.estado !== 200) { location.href = 'index.html'; return; }
  document.getElementById('usuario').textContent = me.datos.usuario.nombre;
  const cat = await api('/api/servicios/categorias');
  const select = document.getElementById('servCategoria');
  cat.datos.datos.forEach((c) => select.add(new Option(c, c)));
  recargar();
})();

// Si ya hay sesion, ir directo al panel
api('/api/me').then((r) => { if (r.estado === 200) location.href = 'panel.html'; });

document.getElementById('formLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await api('/api/login', 'POST', {
    email: document.getElementById('loginEmail').value,
    password: document.getElementById('loginPassword').value
  });
  if (r.estado === 200) location.href = 'panel.html';
  else mostrarMensaje(r.datos.mensaje);
});

document.getElementById('formRegistro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await api('/api/register', 'POST', {
    nombre: document.getElementById('regNombre').value,
    email: document.getElementById('regEmail').value,
    password: document.getElementById('regPassword').value
  });
  if (r.estado === 201) {
    mostrarMensaje('Cuenta creada. Ahora puede ingresar.', 'success');
    e.target.reset();
  } else {
    mostrarMensaje(r.datos.mensaje);
  }
});

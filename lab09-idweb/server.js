require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const { iniciarBD } = require('./db');
const { rutasAuth, rutasServicios, soloConSesion } = require('./rutas');

if (!process.env.SESSION_SECRET) {
  console.error('Falta la variable SESSION_SECRET');
  process.exit(1);
}

const produccion = process.env.NODE_ENV === 'production';
const app = express();

// Render usa un proxy HTTPS delante de la app
if (produccion) app.set('trust proxy', 1);

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: produccion, sameSite: 'lax', maxAge: 1000 * 60 * 60 }
}));

// Frontend: solo se entregan estos archivos (server.js y .env quedan privados)
const paginas = ['index.html', 'panel.html', 'api.js', 'login.js', 'panel.js'];
paginas.forEach((f) => app.get('/' + f, (req, res) => res.sendFile(path.join(__dirname, f))));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// API
app.use('/api', rutasAuth);
app.use('/api/servicios', soloConSesion, rutasServicios);
app.use('/api', (req, res) => res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' }));

// Errores
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
iniciarBD()
  .then(() => app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`)))
  .catch((err) => { console.error('No se pudo conectar a la base de datos:', err.message); process.exit(1); });

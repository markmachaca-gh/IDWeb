const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('./db');
const rutasAuth = express.Router();


const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/register
rutasAuth.post('/register', async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body || {};
    if (!nombre || !nombre.trim() || !email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Complete nombre, email y contraseña' });
    }
    const correo = email.trim().toLowerCase();
    if (!EMAIL.test(correo)) {
      return res.status(400).json({ ok: false, mensaje: 'Email inválido' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, mensaje: 'La contraseña requiere 6 caracteres mínimo' });
    }
    const existe = await pool.query('SELECT id FROM usuarios WHERE email = $1', [correo]);
    if (existe.rowCount > 0) {
      return res.status(409).json({ ok: false, mensaje: 'El email ya está registrado' });
    }
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO usuarios (nombre, email, password) VALUES ($1, $2, $3) RETURNING id, nombre, email',
      [nombre.trim(), correo, hash]);
    res.status(201).json({ ok: true, usuario: rows[0] });
  } catch (err) { next(err); }
});

// POST /api/login
rutasAuth.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Ingrese email y contraseña' });
    }
    const { rows } = await pool.query('SELECT * FROM usuarios WHERE email = $1',
      [email.trim().toLowerCase()]);
    const u = rows[0];
    if (!u || !(await bcrypt.compare(password, u.password))) {
      return res.status(401).json({ ok: false, mensaje: 'Credenciales inválidas' });
    }
    req.session.usuario = { id: u.id, nombre: u.nombre, email: u.email };
    res.json({ ok: true, usuario: req.session.usuario });
  } catch (err) { next(err); }
});

// POST /api/logout
rutasAuth.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true, mensaje: 'Sesión cerrada' });
  });
});

// GET /api/me
rutasAuth.get('/me', (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ ok: false, mensaje: 'No autorizado: inicie sesión' });
  }
  res.json({ ok: true, usuario: req.session.usuario });
});



// Deja pasar solo a quien inicio sesion
function soloConSesion(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({ ok: false, mensaje: 'No autorizado: inicie sesión' });
  }
  next();
}
const rutasServicios = express.Router();


const CATEGORIAS = [
  'Limosinas y carruajes',
  'Sillas y mobiliario',
  'Toldos, pérgolas y estructuras',
  'Animación y desarrollo de eventos',
  'Decoración para fiestas y de temporada'
];

// Valida los datos de un servicio; devuelve un mensaje de error o null
function validar(b) {
  if (!b.nombre || !String(b.nombre).trim()) return 'El nombre es obligatorio';
  if (!CATEGORIAS.includes(b.categoria)) return 'Categoría inválida';
  const precio = Number(b.precio);
  if (!(precio > 0)) return 'El precio debe ser mayor a 0';
  return null;
}

const COLUMNAS = 'id, nombre, categoria, precio::float AS precio, descripcion';

// GET /api/servicios/categorias
rutasServicios.get('/categorias', (req, res) => res.json({ ok: true, datos: CATEGORIAS }));

// GET /api/servicios/resumen  (dashboard)
rutasServicios.get('/resumen', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT categoria, COUNT(*)::int AS cantidad FROM servicios GROUP BY categoria ORDER BY categoria');
    const total = rows.reduce((s, r) => s + r.cantidad, 0);
    res.json({ ok: true, total, porCategoria: rows });
  } catch (err) { next(err); }
});

// GET /api/servicios
rutasServicios.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM servicios ORDER BY id`);
    res.json({ ok: true, datos: rows });
  } catch (err) { next(err); }
});

// POST /api/servicios
rutasServicios.post('/', async (req, res, next) => {
  try {
    const error = validar(req.body || {});
    if (error) return res.status(400).json({ ok: false, mensaje: error });
    const { nombre, categoria, precio, descripcion } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO servicios (nombre, categoria, precio, descripcion)
       VALUES ($1, $2, $3, $4) RETURNING ${COLUMNAS}`,
      [nombre.trim(), categoria, precio, descripcion || null]);
    res.status(201).json({ ok: true, dato: rows[0] });
  } catch (err) { next(err); }
});

// PUT /api/servicios/:id
rutasServicios.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ ok: false, mensaje: 'ID inválido' });
    const error = validar(req.body || {});
    if (error) return res.status(400).json({ ok: false, mensaje: error });
    const { nombre, categoria, precio, descripcion } = req.body;
    const { rows } = await pool.query(
      `UPDATE servicios SET nombre=$1, categoria=$2, precio=$3, descripcion=$4
       WHERE id=$5 RETURNING ${COLUMNAS}`,
      [nombre.trim(), categoria, precio, descripcion || null, id]);
    if (rows.length === 0) return res.status(404).json({ ok: false, mensaje: 'Servicio no encontrado' });
    res.json({ ok: true, dato: rows[0] });
  } catch (err) { next(err); }
});

// DELETE /api/servicios/:id
rutasServicios.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ ok: false, mensaje: 'ID inválido' });
    const r = await pool.query('DELETE FROM servicios WHERE id = $1', [id]);
    if (r.rowCount === 0) return res.status(404).json({ ok: false, mensaje: 'Servicio no encontrado' });
    res.json({ ok: true, mensaje: 'Servicio eliminado' });
  } catch (err) { next(err); }
});



module.exports = { rutasAuth, rutasServicios, soloConSesion };

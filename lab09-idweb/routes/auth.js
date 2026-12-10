const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const router = express.Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/register
router.post('/register', async (req, res, next) => {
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
router.post('/login', async (req, res, next) => {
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
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true, mensaje: 'Sesión cerrada' });
  });
});

// GET /api/me
router.get('/me', (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ ok: false, mensaje: 'No autorizado: inicie sesión' });
  }
  res.json({ ok: true, usuario: req.session.usuario });
});

module.exports = router;

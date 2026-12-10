const express = require('express');
const { pool } = require('../db');
const router = express.Router();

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
router.get('/categorias', (req, res) => res.json({ ok: true, datos: CATEGORIAS }));

// GET /api/servicios/resumen  (dashboard)
router.get('/resumen', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT categoria, COUNT(*)::int AS cantidad FROM servicios GROUP BY categoria ORDER BY categoria');
    const total = rows.reduce((s, r) => s + r.cantidad, 0);
    res.json({ ok: true, total, porCategoria: rows });
  } catch (err) { next(err); }
});

// GET /api/servicios
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM servicios ORDER BY id`);
    res.json({ ok: true, datos: rows });
  } catch (err) { next(err); }
});

// POST /api/servicios
router.post('/', async (req, res, next) => {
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
router.put('/:id', async (req, res, next) => {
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
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ ok: false, mensaje: 'ID inválido' });
    const r = await pool.query('DELETE FROM servicios WHERE id = $1', [id]);
    if (r.rowCount === 0) return res.status(404).json({ ok: false, mensaje: 'Servicio no encontrado' });
    res.json({ ok: true, mensaje: 'Servicio eliminado' });
  } catch (err) { next(err); }
});

module.exports = router;

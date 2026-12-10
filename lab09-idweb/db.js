require('dotenv').config();
const { Pool } = require('pg');

// En la nube la conexion usa SSL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

// Crea las tablas si no existen y carga servicios de ejemplo
async function iniciarBD() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(100) NOT NULL
    )`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS servicios (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(120) NOT NULL,
      categoria VARCHAR(60) NOT NULL,
      precio NUMERIC(10,2) NOT NULL CHECK (precio > 0),
      descripcion VARCHAR(255)
    )`);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM servicios');
  if (rows[0].n === 0) {
    const ejemplos = [
      ['Limosina de lujo 8 horas', 'Limosinas y carruajes', 850, 'Limosina para bodas y quinceañeros'],
      ['Carruaje clásico', 'Limosinas y carruajes', 600, 'Carruaje con dos caballos'],
      ['Silla Tiffany (x50)', 'Sillas y mobiliario', 150, 'Pack de 50 sillas blancas'],
      ['Mesa redonda (x10)', 'Sillas y mobiliario', 120, 'Pack de 10 mesas con mantel'],
      ['Toldo 6x12 m', 'Toldos, pérgolas y estructuras', 400, 'Toldo blanco impermeable'],
      ['Pérgola de madera', 'Toldos, pérgolas y estructuras', 550, 'Pérgola decorada para ceremonias'],
      ['Animación infantil 3 horas', 'Animación y desarrollo de eventos', 300, 'Show con juegos y payaso'],
      ['Decoración con globos', 'Decoración para fiestas y de temporada', 250, 'Arco de globos y mesa dulce']
    ];
    for (const e of ejemplos) {
      await pool.query(
        'INSERT INTO servicios (nombre, categoria, precio, descripcion) VALUES ($1, $2, $3, $4)', e);
    }
  }
}

module.exports = { pool, iniciarBD };

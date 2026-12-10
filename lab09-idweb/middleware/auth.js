// Deja pasar solo a quien inicio sesion
module.exports = (req, res, next) => {
  if (!req.session.usuario) {
    return res.status(401).json({ ok: false, mensaje: 'No autorizado: inicie sesión' });
  }
  next();
};

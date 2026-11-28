const { config, estaActiva } = require('../config');

// Middleware de feature flag: deja pasar la petición solo si la funcionalidad
// está activa en la variante actual; si no, responde 403.
function requiereFuncionalidad(funcionalidad) {
  return (req, res, next) => {
    if (estaActiva(funcionalidad)) return next();
    res.status(403).json({
      error: `La funcionalidad "${funcionalidad}" no está disponible en ${config.nombre}`,
      variante: config.variante
    });
  };
}

module.exports = { requiereFuncionalidad };

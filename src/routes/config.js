const router = require('express').Router();
const { config } = require('../config');

// La interfaz web consulta esta ruta para saber qué mostrar y qué ocultar.
router.get('/', (req, res) => res.json(config));

module.exports = router;

const router = require('express').Router();
const reportesService = require('../services/reportesService');
const { requiereFuncionalidad } = require('../middleware/funcionalidad');

// Todo este módulo existe solo si la variante tiene "reportes" activo.
router.use(requiereFuncionalidad('reportes'));

router.get('/', (req, res) => res.json(reportesService.resumen()));

router.get('/ventas.csv', requiereFuncionalidad('exportarCsv'), (req, res) => {
  res.type('text/csv');
  res.attachment('ventas.csv');
  res.send('﻿' + reportesService.ventasCsv()); // BOM para que Excel lea bien las tildes
});

module.exports = router;

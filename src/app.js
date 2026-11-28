// La app se exporta sin llamar a listen() para poder probarla con Jest + Supertest.
const path = require('path');
const express = require('express');
const { version } = require('../package.json');
const { config } = require('./config'); // variante activa (basica | premium)

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => res.json({ estado: 'ok', version, variante: config.variante }));

// Funcionalidades obligatorias: iguales en todas las variantes
app.use('/api/config', require('./routes/config'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/clientes', require('./routes/clientes'));
app.use('/api/ventas', require('./routes/ventas'));

// Funcionalidades opcionales: protegidas por feature flags (ver src/middleware/funcionalidad.js)
app.use('/api/reportes', require('./routes/reportes'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

module.exports = app;

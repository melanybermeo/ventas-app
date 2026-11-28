# Registro de cambios (CHANGELOG)

Todos los cambios importantes del proyecto se registran en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [1.1.0] - 2026-11-28

### Agregado
- Variantes **Básica** y **Premium** con feature flags (`config/basica.json`, `config/premium.json`) sobre una sola base de código; la variante se elige con la variable de entorno `VARIANTE`.
- Funcionalidades opcionales (solo Premium): descuentos en ventas (máx. 20 %), reportes de ventas y exportación de ventas a CSV.
- Tema de interfaz por variante (Estándar / Premium) y endpoint `/api/config`.
- Validación automatizada de la configuración (`npm run validar:config`) integrada al pipeline de CI, y pruebas de las dos variantes.
- Modelo de características en `docs/modelo-caracteristicas.drawio`.

### Cambiado
- `/api/health` informa la variante activa; el artefacto del build incluye la carpeta `config/`.

## [1.0.0] - 2026-11-27

### Agregado
- Sistema base de ventas en Node.js/Express.
- Inicio de sesión de usuarios.
- Gestión de productos (listar, consultar, crear con validaciones).
- Gestión de clientes (listar, consultar, crear con validación de cédula).
- Registro de ventas con cálculo de subtotal, IVA (15 %) y total, y control de stock.
- Interfaz web (`public/index.html`): inicio de sesión, panel con resumen, productos, clientes y carrito de venta.
- Endpoint `/api/health` que muestra la versión del sistema.
- Pruebas automatizadas con Jest (8 pruebas).
- Workflow de CI/CD con GitHub Actions: pruebas, build, artefacto descargable y despliegue automático en Render (Básica y Premium).

### Corregido
- Aserción de la prueba de health check tras el fallo intencional del pipeline.
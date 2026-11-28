# Sistema de Ventas

Proyecto del **Componente Práctico 2** de *Gestión de la Configuración de Software* (UNEMI, Carrera de Software).
Implementa un flujo de integración y despliegue continuo con gestión de la variabilidad sobre un sistema de ventas sencillo.

## Integrantes

| Integrante | Responsabilidad | Rama |
|---|---|---|
| Melanie Bermeo | Repositorio, versionado y coordinación | `main`, `develop` |
| Jesús Sánchez | Pruebas automatizadas | `feature/pruebas` |
| Anthony Hernández | Integración y despliegue continuo (CI/CD) | `feature/ci-cd` |
| José Farías | Variabilidad y reutilización | `feature/variantes` |

## Funcionalidades (versión base)

- Inicio de sesión
- Productos (listar, consultar, crear)
- Clientes (listar, consultar, crear)
- Ventas (registrar con subtotal, IVA 15 % y total; descuenta stock)

## Variantes: Básica y Premium

El sistema es **un solo proyecto con un solo código**. Las dos variantes se obtienen cambiando únicamente el archivo de configuración que se carga (feature flags):

| Funcionalidad | Tipo | Básica | Premium |
|---|---|:---:|:---:|
| Inicio de sesión | Obligatoria | ✔ | ✔ |
| Productos | Obligatoria | ✔ | ✔ |
| Clientes | Obligatoria | ✔ | ✔ |
| Ventas con IVA 15 % y control de stock | Obligatoria | ✔ | ✔ |
| Descuentos en ventas (máx. 20 %) | Opcional | ✘ | ✔ |
| Reportes de ventas | Opcional | ✘ | ✔ |
| Exportar ventas a CSV (requiere Reportes) | Opcional | ✘ | ✔ |
| Tema de interfaz | Alternativa | Estándar | Premium |

- Configuración: `config/basica.json` y `config/premium.json`.
- La variante se elige con la variable de entorno `VARIANTE` (por defecto `basica`).
- `src/config/` carga y valida la configuración; `src/middleware/funcionalidad.js` bloquea (403) las rutas de funcionalidades desactivadas; la interfaz consulta `/api/config` para mostrar u ocultar opciones.
- Validación automatizada: `npm run validar:config` (también se ejecuta en el pipeline de CI).
- Modelo de características: [`docs/modelo-caracteristicas.drawio`](docs/modelo-caracteristicas.drawio).

## Cómo ejecutarlo

Requisito: Node.js 18 o superior.

```bash
npm install
npm start               # variante indicada en VARIANTE (por defecto Básica) en el puerto 3000
npm run start:basica    # Básica en http://localhost:3000
npm run start:premium   # Premium en http://localhost:3001
npm run validar:config  # valida config/*.json
```

Abrir http://localhost:3000. Usuario de prueba: `admin` / `admin123`.

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado, versión y variante activa |
| GET | `/api/config` | Configuración de la variante (feature flags) |
| GET | `/api/reportes` | Resumen de ventas (solo Premium) |
| GET | `/api/reportes/ventas.csv` | Exportar ventas en CSV (solo Premium) |
| POST | `/api/auth/login` | Inicio de sesión `{ usuario, clave }` |
| GET / POST | `/api/productos` | Listar / crear `{ nombre, precio, stock }` |
| GET | `/api/productos/:id` | Consultar un producto |
| GET / POST | `/api/clientes` | Listar / crear `{ nombre, cedula, email }` |
| GET | `/api/clientes/:id` | Consultar un cliente |
| GET / POST | `/api/ventas` | Listar / registrar `{ clienteId, items: [{ productoId, cantidad }], descuento? }` (`descuento` en %, solo Premium) |

## Estructura

```
config/             # basica.json y premium.json (feature flags de cada variante)
docs/               # Modelo de características (Draw.io)
scripts/            # validar-config.js (validación automatizada de la configuración)
src/
  app.js            # Configuración de Express (se exporta para las pruebas)
  server.js         # Arranque del servidor
  config/           # Carga y validación de la variante activa
  middleware/       # Feature flags en las rutas
  data/store.js     # Datos en memoria
  routes/           # Rutas de la API
  services/         # Lógica de negocio (aquí se enfocan las pruebas)
public/index.html   # Interfaz web (se adapta a la variante activa)
```

## Flujo de trabajo con Git

- `main`: versión estable; solo recibe cambios desde `develop` mediante Pull Request.
- `develop`: integración de las funcionalidades.
- `feature/<tarea>`: una rama por integrante, creada desde `develop`.

Cada integrante:

```bash
git clone <link-del-repo>
cd ventas-app
git checkout develop
git checkout -b feature/<tarea>
# ...cambios...
git add .
git commit -m "feat: descripción corta"
git push -u origin feature/<tarea>
```

Luego abre un Pull Request de su rama hacia `develop`. Antes de seguir trabajando: `git pull origin develop`.

### Convención de commits

`feat:` nueva funcionalidad · `fix:` corrección · `test:` pruebas · `ci:` pipeline · `docs:` documentación · `refactor:` reorganización de código.

## Versiones

Se usa versionado semántico (`MAYOR.MENOR.PARCHE`). Los cambios se registran en [CHANGELOG.md](CHANGELOG.md).

- `v1.0.0`: sistema base estable.
- `v1.1.0`: variantes Básica y Premium con CI/CD.

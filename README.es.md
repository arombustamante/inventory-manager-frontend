# Inventory Manager Frontend

[English](README.md) | **Español**

[![CI](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml)

Aplicación web en Angular para gestionar un inventario de productos: panel de inicio, CRUD con búsqueda y filtros, y reporte de stock con gráficos, con login JWT.
Es el frontend de [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI) (Spring Boot).

![Panel de inicio](docs/screenshots/dashboard.jpg)

## Tecnologías

- Angular 17 con componentes standalone, y guards e interceptores funcionales
- TypeScript en modo estricto y RxJS
- Bootstrap 5 y Bootstrap Icons
- Chart.js 4
- Jasmine y Karma para las pruebas unitarias
- GitHub Actions

## Funcionalidades

- Login con JWT. La app vuelve al login cuando el token expira o el API lo rechaza
- Panel de inicio con valor del inventario, unidades, productos por reponer y valor por categoría
- Crear, editar y eliminar productos, en una lista con búsqueda, filtros, orden y paginación. Los filtros se guardan en la URL
- Validación de formularios con las mismas reglas del API, y los mensajes del propio API junto a cada campo
- Vista de categorías con enlace a los productos de cada una, incluidas las creadas fuera de esta app
- Reporte con gráficos y totales de stock y valor por categoría
- Diseño adaptable a móvil con menú lateral
- Estados de carga, vacío y error en todas las pantallas que leen datos

## Capturas

| Productos | Formulario de producto |
|---|---|
| ![Productos](docs/screenshots/products.jpg) | ![Formulario de producto](docs/screenshots/product-form.jpg) |

| Categorías | Reporte de stock |
|---|---|
| ![Categorías](docs/screenshots/categories.jpg) | ![Reporte de stock](docs/screenshots/report.jpg) |

| Login |
|---|
| ![Login](docs/screenshots/login.jpg) |

## Cómo levantar el proyecto

### 1. Levantar el API

Requiere Docker.

```bash
git clone https://github.com/arombustamante/InventoryManagerAPI.git
cd InventoryManagerAPI
cp .env.example .env
```

Edita `.env` y pon tus propios valores. `ADMIN_EMAIL` y `ADMIN_PASSWORD` crean el usuario con el que iniciarás sesión. Después ejecuta:

```bash
docker compose up -d --build
```

El API queda disponible en `http://localhost:8080`.

### 2. Levantar el frontend

Requiere Node.js 20.9 o superior.

```bash
git clone https://github.com/arombustamante/inventory-manager-frontend.git
cd inventory-manager-frontend
npm ci
npm start
```

Abre **http://localhost:4200** e inicia sesión con el usuario admin. Usa ese puerto: es el único origen que acepta el API (CORS).

### URL del API

Se configura en `src/environments/environment.ts` (build de producción) y `src/environments/environment.development.ts` (`npm start`).

## Estructura del proyecto

```
src
├── app
│   ├── core
│   │   ├── guards         # Protege las rutas que necesitan login
│   │   ├── interceptors   # Agrega el JWT y maneja las respuestas 401
│   │   ├── services       # Llamadas al API y sesión
│   │   └── utils          # Lee las respuestas de error del API
│   ├── layout             # Menú lateral y marco de la página
│   ├── pages              # Una carpeta por pantalla
│   └── shared             # Componentes reutilizables, modelos y cálculos del inventario
├── environments           # URL del API
├── testing                # Utilidades para las pruebas
└── styles.css             # Tema: colores y estilos sobre Bootstrap
```

## Comandos

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo en `http://localhost:4200` |
| `npm run build` | Build de producción en `dist/` |
| `npm test` | Pruebas unitarias en modo watch |
| `npm run test:ci` | Pruebas unitarias una sola vez, en Chrome sin ventana |

GitHub Actions ejecuta las pruebas y el build de producción en cada pull request y en cada push a `main`.

## Licencia

[MIT](LICENSE)

## Autor

**Arom Bustamante** · [GitHub](https://github.com/arombustamante)

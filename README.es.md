# Inventory Manager Frontend

[English](README.md) | **Español**

[![CI](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular-22-red)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-purple)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Aplicación web en Angular para gestionar un inventario de productos: panel de inicio, CRUD con búsqueda y filtros, y reporte de stock con gráficos, con login JWT.
Es el frontend de [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI) (Spring Boot).

> JWT認証付きの在庫管理Webアプリ（Angular）。バックエンドは [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI)（Java / Spring Boot）

![Panel de inicio](docs/screenshots/dashboard.jpg)

## Sobre el proyecto

**El problema.** Un negocio pequeño que lleva su stock en una hoja de cálculo no puede responder fácilmente preguntas del día a día: *¿Qué se está acabando? ¿Cuánto dinero hay en stock? ¿Qué categoría vale más?* Actualizarla a mano es lento y nada evita los errores.

**La solución.** Esta app responde esas preguntas de un vistazo y hace que cada cambio sea seguro:

- Un **panel de inicio** con el valor del inventario, las unidades, los productos por reponer y el valor por categoría.
- Una **lista de productos** para buscar, filtrar, ordenar y paginar, con enlaces que conservan los filtros.
- **Formularios** que validan los datos antes de llegar al API, con una vista previa en vivo del valor del stock.
- Un **reporte de stock** con gráficos y una tabla con los mismos números.

**Para quién es.** Un administrador que gestiona el stock de un negocio, desde el ordenador o el móvil.

**Cómo encaja en el sistema.** La app obtiene los productos de [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI), que los valida y los guarda en MySQL. Los totales, el estado del stock y los gráficos se calculan en el navegador a partir de esa lista, así todas las pantallas muestran los mismos números.

```mermaid
flowchart LR
    Admin(["Administrador"]) --> FE["inventory-manager-frontend<br/>Angular · :4200"]
    FE -->|"HTTP + JSON<br/>Bearer JWT"| API["InventoryManagerAPI<br/>Spring Boot · :8080"]
    API --> DB[("MySQL 8")]
    Dev(["Desarrollador"]) -->|"Swagger UI / curl"| API
```

**Reglas de negocio principales**

- Estado del stock: **Low** con 5 unidades o menos (se muestra *Out of stock* con 0), **Medium** de 6 a 20, **Healthy** más de 20. Low significa "por reponer".
- Valor del stock = unidades × precio unitario; el valor del inventario es la suma de todos los productos.
- El formulario sigue las reglas del API: nombre de hasta 100 caracteres, una categoría, un stock entero de 0 o más y un precio con como máximo 2 decimales.
- Borrar un producto pide confirmación y no se puede deshacer.
- Cuando la sesión caduca o el API rechaza el token, la app vuelve a la página de login.

## Tecnologías

- Angular 22 con componentes standalone, control de flujo integrado (`@if`, `@for`), y guards e interceptores funcionales
- TypeScript en modo estricto y RxJS
- Bootstrap 5 y Bootstrap Icons
- Chart.js 4
- Vitest (con jsdom) para las pruebas unitarias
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

## Decisiones de diseño

- **Un solo lugar para la autenticación.** Un interceptor funcional agrega el JWT a cada petición y maneja las respuestas `401` en un solo lugar, así que ninguna pantalla tiene que ocuparse por su cuenta de los tokens expirados.
- **El API es la fuente de verdad de la validación.** Los formularios repiten las reglas del API para dar una respuesta rápida, pero los errores `ProblemDetail` del API también se asignan a cada campo, así que ambos lados nunca se contradicen.
- **Filtros en la URL.** La búsqueda, los filtros, el orden y la página viven en los parámetros de la URL, así que una lista filtrada se puede recargar, guardar en favoritos o compartir.
- **Cálculos fuera de los componentes.** Los totales del inventario y el valor por categoría son funciones simples en `shared`, lo que mantiene los componentes pequeños y hace que los cálculos sean fáciles de probar.
- **Cada pantalla maneja sus estados.** Los estados de carga, vacío y error son parte de cada página, no algo añadido al final.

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

Requiere Node.js 22.22.3 o superior (o 24.15+).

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
| `npm run test:ci` | Pruebas unitarias una sola vez, con Vitest |

GitHub Actions ejecuta las pruebas y el build de producción en cada pull request y en cada push a `main`.

## Licencia

[MIT](LICENSE)

## Autor

**Arom Bustamante** · [GitHub](https://github.com/arombustamante)

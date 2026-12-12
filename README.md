# Inventory Manager Frontend

**English** | [Español](README.es.md)

[![CI](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml)

Angular web app for managing a product inventory: a dashboard, product CRUD with search and filters, and a stock report with charts, behind a JWT login.
It is the frontend of [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI) (Spring Boot).

![Dashboard](docs/screenshots/dashboard.jpg)

## Tech stack

- Angular 17 with standalone components, and functional guards and interceptors
- TypeScript in strict mode and RxJS
- Bootstrap 5 and Bootstrap Icons
- Chart.js 4
- Jasmine and Karma for unit tests
- GitHub Actions

## Features

- Login with JWT. The app returns to the login page when the token expires or the API rejects it
- Dashboard with inventory value, units, products to restock and value by category
- Create, edit and delete products, in a list with search, filters, sorting and pagination. The filters are kept in the URL
- Form validation that matches the API rules, plus the API's own error messages next to each field
- Category overview that links to the products of each one, including categories created outside this app
- Report with charts and totals of stock and value by category
- Responsive layout with a side menu
- Loading, empty and error states on every screen that reads data

## Screenshots

| Products | Product form |
|---|---|
| ![Products](docs/screenshots/products.jpg) | ![Product form](docs/screenshots/product-form.jpg) |

| Categories | Stock report |
|---|---|
| ![Categories](docs/screenshots/categories.jpg) | ![Stock report](docs/screenshots/report.jpg) |

| Login |
|---|
| ![Login](docs/screenshots/login.jpg) |

## Getting started

### 1. Start the API

Requires Docker.

```bash
git clone https://github.com/arombustamante/InventoryManagerAPI.git
cd InventoryManagerAPI
cp .env.example .env
```

Edit `.env` and set your own values. `ADMIN_EMAIL` and `ADMIN_PASSWORD` create the user you will log in with. Then run:

```bash
docker compose up -d --build
```

The API is available at `http://localhost:8080`.

### 2. Start the frontend

Requires Node.js 20.9 or later.

```bash
git clone https://github.com/arombustamante/inventory-manager-frontend.git
cd inventory-manager-frontend
npm ci
npm start
```

Open **http://localhost:4200** and log in with the admin user. Use that port: it is the only origin the API accepts (CORS).

### API URL

It is set in `src/environments/environment.ts` (production build) and `src/environments/environment.development.ts` (`npm start`).

## Project structure

```
src
├── app
│   ├── core
│   │   ├── guards         # Protects the routes that need a login
│   │   ├── interceptors   # Adds the JWT and handles 401 responses
│   │   ├── services       # Calls to the API and session
│   │   └── utils          # Reads the API error responses
│   ├── layout             # Side menu and page frame
│   ├── pages              # One folder per screen
│   └── shared             # Reusable components, models and inventory calculations
├── environments           # API URL
├── testing                # Test helpers
└── styles.css             # Theme: colors and styles on top of Bootstrap
```

## Scripts

| Command | Description |
|---|---|
| `npm start` | Development server at `http://localhost:4200` |
| `npm run build` | Production build in `dist/` |
| `npm test` | Unit tests in watch mode |
| `npm run test:ci` | Unit tests once, in headless Chrome |

GitHub Actions runs the tests and the production build on every pull request and every push to `main`.

## License

[MIT](LICENSE)

## Author

**Arom Bustamante** · [GitHub](https://github.com/arombustamante)

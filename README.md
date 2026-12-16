# Inventory Manager Frontend

**English** | [Español](README.es.md)

[![CI](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/arombustamante/inventory-manager-frontend/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular-22-red)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-purple)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Angular web app for managing a product inventory: a dashboard, product CRUD with search and filters, and a stock report with charts, behind a JWT login.
It is the frontend of [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI) (Spring Boot).

> JWT認証付きの在庫管理Webアプリ（Angular）。バックエンドは [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI)（Java / Spring Boot）

![Dashboard](docs/screenshots/dashboard.jpg)

## About the project

**The problem.** A small business that keeps its stock in a spreadsheet cannot easily answer everyday questions: *What is running out? How much money is in stock? Which category is worth the most?* Updating it by hand is slow, and nothing stops mistakes.

**The solution.** This app answers those questions at a glance and makes every change safe:

- A **dashboard** with the inventory value, units, products to restock and value by category.
- A **product list** to search, filter, sort and page, with links that keep the filters.
- **Forms** that validate the data before it reaches the API, with a live preview of the stock value.
- A **stock report** with charts and a table with the same numbers.

**Who it is for.** An administrator who manages the stock of a business, from a desktop or a phone.

**How it fits in the system.** The app gets the products from [InventoryManagerAPI](https://github.com/arombustamante/InventoryManagerAPI), which validates and stores them in MySQL. Totals, stock status and charts are calculated in the browser from that list, so every screen shows the same numbers.

```mermaid
flowchart LR
    Admin(["Administrator"]) --> FE["inventory-manager-frontend<br/>Angular · :4200"]
    FE -->|"HTTP + JSON<br/>Bearer JWT"| API["InventoryManagerAPI<br/>Spring Boot · :8080"]
    API --> DB[("MySQL 8")]
    Dev(["Developer"]) -->|"Swagger UI / curl"| API
```

**Main business rules**

- Stock status: **Low** with 5 units or fewer (shown as *Out of stock* at 0), **Medium** from 6 to 20, **Healthy** over 20. Low means "to restock".
- Stock value = units × unit price; the inventory value is the sum of all products.
- The product form follows the API rules: a name up to 100 characters, a category, a whole stock of 0 or more, and a price with at most 2 decimals.
- Deleting a product asks for confirmation and cannot be undone.
- When the session expires or the API rejects the token, the app goes back to the login page.

## Tech stack

- Angular 22 with standalone components, built-in control flow (`@if`, `@for`), and functional guards and interceptors
- TypeScript in strict mode and RxJS
- Bootstrap 5 and Bootstrap Icons
- Chart.js 4
- Vitest (with jsdom) for unit tests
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

## Design decisions

- **One place for authentication.** A functional interceptor adds the JWT to every request and handles `401` responses in one place, so no screen has to deal with expired tokens on its own.
- **The API is the source of truth for validation.** The forms repeat the API rules for quick feedback, but the API's `ProblemDetail` errors are also mapped to each field, so both sides never disagree.
- **Filters in the URL.** Search, filters, sorting and page live in the query string, so a filtered list can be refreshed, bookmarked or shared.
- **Calculations outside the components.** Inventory totals and value by category are plain functions in `shared`, which keeps components small and makes the math easy to unit test.
- **Every screen handles its states.** Loading, empty and error states are part of each page, not an afterthought.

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

Requires Node.js 22.22.3 or later (or 24.15+).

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
| `npm run test:ci` | Unit tests once, with Vitest |

GitHub Actions runs the tests and the production build on every pull request and every push to `main`.

## License

[MIT](LICENSE)

## Author

**Arom Bustamante** · [GitHub](https://github.com/arombustamante)

# CLAUDE.md — inventory-manager-frontend

Architecture guide for the frontend: what each folder, component and flow does, the rules the code follows, and why it is built that way.

---

## Project status

**Working and published (December 2026).** Every screen works against the real API. 34 unit tests pass, and GitHub Actions runs them and the production build on every pull request and every push to `main`.

Upgraded from Angular 17 to 22 (one major version at a time with `ng update`). Unit tests moved from Karma + Jasmine to Vitest. `npm audit` reports 0 vulnerabilities.

---

## 1. What the project is

Angular web app for managing a product inventory, with a CRM-style layout (side menu, dashboard, filterable lists).

- The user logs in with email and password and gets a **JWT** from the API.
- Every screen except login needs that token.
- It is the frontend of [`InventoryManagerAPI`](https://github.com/arombustamante/InventoryManagerAPI) (Spring Boot, at `http://localhost:8080`). The API has its own `CLAUDE.md`.

---

## 2. Commands

| Action | Command |
|---|---|
| Install the exact dependencies | `npm ci` |
| Development server at `http://localhost:4200` | `npm start` |
| Unit tests once, like CI | `npm run test:ci` |
| Unit tests in watch mode | `npm test` |
| Production build in `dist/` | `npm run build` |
| Start the API (from the `InventoryManagerAPI` folder) | `docker compose up -d` |
| Stop the API and keep its data | `docker compose stop` |

The app needs the API running. The port must be **4200**: it is the only origin the API accepts (CORS). The login user is the one defined by `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the API's `.env`.

---

## 3. Tech stack

| Technology | Version | Used for |
|---|---|---|
| Angular | 22.3 | Framework: standalone components, router, template-driven forms |
| TypeScript | 6.0 (strict) | Language, with `strictTemplates` |
| RxJS | 7.8 | HTTP calls |
| Bootstrap | 5.3 | Grid, forms, modal and mobile menu (CSS and JS) |
| Bootstrap Icons | 1.13 | Icons |
| Chart.js | 4 | Charts of the stock report |
| Vitest + jsdom | 5 / 31 | Unit tests (`@angular/build:unit-test` builder), no browser needed |
| GitHub Actions | Node 22 | CI |

Bootstrap comes from npm and is loaded through `angular.json`, not from a CDN.

---

## 4. Architecture

```
            Browser
               │
               ▼
┌──────────────────────────────────────────────────┐
│ app.routes.ts   authGuard: is there a valid      │
│                 session? If not, go to /login    │
└──────────────────────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ layout/         ShellComponent: side menu, page  │
│                 and confirmation message (toast) │
└──────────────────────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ pages/          One component per screen. Keeps  │
│                 the screen state, calls services │
└──────────────────────────────────────────────────┘
       │ uses                         │ calls
       ▼                              ▼
┌───────────────────────┐  ┌────────────────────────┐
│ shared/  components,  │  │ core/services/         │
│ models, calculations  │  │ ProductService, Auth…  │
└───────────────────────┘  └────────────────────────┘
                                      ▼
                           tokenInterceptor (adds JWT)
                                      ▼
                           InventoryManagerAPI
```

**Rules the code follows:**
- Only the services in `core/services` use `HttpClient`.
- The API URL is only in `src/environments`.
- API errors are always read with `toApiError`; screens never read `HttpErrorResponse` themselves.
- Stock limits and totals are only calculated in `shared/utils/inventory.ts`.
- `shared/` components do not call the API. They receive data with `@Input` and report with `@Output`.
- Colors are only defined as CSS variables at the top of `styles.css`. The charts read them from there.

---

## 5. Folder structure

```
src/
├── app/
│   ├── app.component.*              only a <router-outlet>
│   ├── app.config.ts                router and HttpClient with the interceptor
│   ├── app.routes.ts                all the routes
│   ├── core/
│   │   ├── guards/auth.guard.ts
│   │   ├── interceptors/token.interceptor.ts
│   │   ├── services/                auth, product and toast services
│   │   └── utils/api-error.ts
│   ├── layout/shell/                side menu and page frame
│   ├── pages/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── inventory-list/          /products
│   │   ├── inventory-add/           /products/add
│   │   ├── inventory-edit/          /products/edit/:id
│   │   ├── categories/
│   │   └── stock-report/
│   └── shared/
│       ├── components/              product-form, page-state, stock-badge
│       ├── constants/categories.ts
│       ├── models/                  Product, ProductRequest, AuthResponse
│       └── utils/inventory.ts
├── environments/                    API URL (production and development)
├── testing/fake-jwt.ts              unsigned tokens for the tests
├── index.html · main.ts
└── styles.css                       the whole theme
```

Specs (`*.spec.ts`) live next to the file they test.

### `core/`
- **`authGuard`** — `CanActivateFn`. Returns `true` with a valid session, or a `UrlTree` to `/login`.
- **`tokenInterceptor`** — adds `Authorization: Bearer ...` only to requests for the API, never to other servers or to `/auth/`. On a 401 it logs out and goes to `/login`.
- **`AuthService`** — login, logout, and the token in `localStorage`. `isLogged()` reads `exp`, and treats an unreadable token as logged out. `getEmail()` reads `sub`.
- **`ProductService`** — the five calls of the product CRUD.
- **`ToastService`** — a signal with the current confirmation message. The shell shows it, so it survives a page change.
- **`toApiError`** — turns any error into `{ message, fields }` (section 7).

### `layout/shell`
- Side menu, user email, log out and toast. Below 992px the menu is a Bootstrap offcanvas opened with a button.

### `pages/`
- **`login`** — the only screen outside the shell.
- **`dashboard`** — totals, value by category (top 6), products to restock (top 5) and the latest 5 products.
- **`inventory-list`** — search, category and stock filters, sorting, 10 products per page, and the delete dialog.
- **`inventory-add` / `inventory-edit`** — both use `app-product-form`. They save, show the toast and go back to the list.
- **`categories`** — a card per category in use, linking to the filtered list.
- **`stock-report`** — two bar charts and a table with the same data. Destroys its charts in `ngOnDestroy`.

### `shared/`
- **`product-form`** — the form to create and edit. Shows the API's field errors, and the value and stock status while typing.
- **`page-state`** — loading and error messages with a "Try again" button.
- **`stock-badge`** — stock status with icon and text, never color alone.
- **`categories.ts`** — default categories, and `mergeCategories`, which adds unknown ones coming from the API.
- **`inventory.ts`** — `stockStatus` (5 or fewer is low, 20 or fewer is medium, the rest healthy), `summarizeByCategory` and `sumBy`.

---

## 6. Routes and main flows

| Route | Screen |
|---|---|
| `/login` | Login (public) |
| `/dashboard` | Dashboard (default) |
| `/products?q=&category=&status=` | Product list; the filters are optional |
| `/products/add` · `/products/edit/:id` | Product form |
| `/products/categories` | Categories |
| `/products/report` | Stock report, loaded on demand so Chart.js is not in the initial bundle |
| anything else | Redirects to the dashboard |

**Login:** form → `POST /auth/login` → the token is saved → `/dashboard`. A wrong password shows the API message in the page.

**Expired session:** the guard catches it when changing page. If it expires while on a page, the API answers 401 and the interceptor goes to `/login`.

**Filters:** the URL is the source of truth. Changing a filter navigates with new query parameters; the component listens to them and updates the list. That is why a filtered list can be linked and reloaded.

**Save a product:** local validation → `POST` or `PUT` → toast and back to the list. On a 400, each API message appears next to its field.

---

## 7. Error handling

The API answers with **ProblemDetail** (`detail`, and `errors` for validation).

| Situation | What the user sees |
|---|---|
| API not reachable (status 0) | "Cannot reach the server. Check that the API is running." |
| Error with `detail` | The API's own message |
| 400 with `errors` | The general message, plus each one next to its field |
| 401 outside `/auth/` | The login page |
| Anything else | "Something went wrong. Please try again." |

Loading, empty and error are three different states: an API failure must never look like an empty inventory.

---

## 8. API contract

| Method | Path | Body | Response |
|---|---|---|---|
| `POST` | `/auth/login` | `{ email, password }` | `{ token }` |
| `GET` | `/api/products` | — | `Product[]` (no pagination) |
| `GET` | `/api/products/{id}` | — | `Product` |
| `POST` | `/api/products` | `ProductRequest` | `201` + `Product` |
| `PUT` | `/api/products/{id}` | `ProductRequest` | `Product` |
| `DELETE` | `/api/products/{id}` | — | `204` |

The form repeats the rules of `ProductRequest.java`. **If they change in the API, change them here too:**

| Field | Rules |
|---|---|
| `name` | required, not only spaces, up to 100 characters |
| `category` | required, chosen from a list (the API allows any text up to 50) |
| `stock` | whole number, 0 or more |
| `price` | 0 or more, up to 10 integer digits and 2 decimals |

---

## 9. Configuration

- `src/environments/environment.ts` — production build. **It still points to `http://localhost:8080`**; change it before deploying.
- `src/environments/environment.development.ts` — used by `npm start`.
- `angular.json` — global styles and scripts, and the bundle budget (warning at 900 kB, error at 1 MB; it is about 805 kB now).

These files end up in the browser, so they must never contain secrets.

---

## 10. Security: key decisions

- The guard only improves navigation. **The real protection is in the API**, which checks the signature and role on every request.
- The token is only sent to the API URL.
- The token is in `localStorage`: simple and enough for this project, but any script injected in the page could read it. An `HttpOnly` cookie would avoid that and needs backend changes.
- Angular escapes the values in templates. Do not use `innerHTML` with API data.

---

## 11. Tests (34 in total)

| Spec | Count | What it checks |
|---|---|---|
| `auth.service` | 7 | Login call, valid, expired and unreadable tokens, email, logout |
| `product-form` | 7 | Trims the name, keeps an unknown category, rejects six kinds of invalid product |
| `token.interceptor` | 5 | Token only for the API, 401 handling |
| `inventory-list.component` | 5 | Filters in the URL, sorting, and deleting the last product of a page or category |
| `api-error` | 3 | ProblemDetail, API not reachable, other errors |
| `auth.guard` | 2 | Allows or redirects |
| `categories` | 2 | Merges default and unknown categories |
| `inventory` | 2 | Stock limits and totals by category |
| `shell.component` | 1 | Cmd/Ctrl + click works on the menu links |

Without tests yet: dashboard, categories, report, login, add and edit screens, and `ProductService`.

---

## 12. CI

`.github/workflows/ci.yml` has one job, on every pull request and every push to `main`: `npm ci`, `npm run test:ci` and `npm run build`, with Node 22.

---

## 13. Project conventions

- **Commits:** in English, Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `ci:`, `chore:`). One commit per topic.
- **Work on a branch** and merge into `main` with a pull request, once CI passes.
- **Language:** code, interface text and commits in English.
- **Components:** standalone, with constructor injection. Templates in their own file, except very small ones.
- **Functional style** for guards and interceptors.
- **Types:** no `any`. API shapes go in `shared/models`.
- **Messages:** success with `ToastService`, errors inside the page. Never `alert()`.
- **Accessibility:** real labels, `aria-label` on icon-only buttons, status never by color alone, and a table next to every chart.
- **Every behavior change comes with a test.** Run `npm run test:ci` and `npm run build` before each commit.
- `README.md` and `README.es.md` say the same: update both, and the screenshots if the design changes.

---

## 14. Non-obvious details (gotchas)

- **Do not use `data-bs-dismiss` on links.** Bootstrap cancels the click and Cmd/Ctrl + click stops opening a new tab. The menu links call `closeMenu()` instead.
- **The tests do not load Bootstrap's script.** `shell.component.spec.ts` defines a minimal `bootstrap.Offcanvas` on `globalThis`; without it, `closeMenu()` fails because `bootstrap` is not defined.
- **No `fakeAsync` in the tests.** Vitest does not run in zone.js's ProxyZone; use `async` tests with `await fixture.whenStable()` instead.
- **`isActive` in the shell is written by hand:** with `routerLinkActive`, "Products" would also look active on Categories and Report, which share its path.
- **The list keeps the chosen category as an option** even after deleting its last product. Otherwise the filter would look blank.
- **The report calls `detectChanges()` before drawing:** the canvases are inside an `@if` and do not exist until then.
- **`.table-responsive { position: relative }`** keeps the visually hidden header from widening the page on mobile.

---

## 15. Known limitations

- The app still uses zone.js (`provideZoneChangeDetection()` in `app.config.ts`) and `ChangeDetectionStrategy.Eager` in every component, to keep the pre-v22 behavior. Going zoneless/OnPush is possible but needs every screen checked.
- The tests run in jsdom, not a real browser, so layout and CSS are not covered.
- No public deployment. It needs the production API URL, and the API only accepts `http://localhost:4200` (fixed in its `SecurityConfig`).
- Search, filters and pages are calculated in the browser, because the API returns every product. Fine for hundreds of products, not for many thousands.
- The API only has the `ADMIN` role, so the interface has no read-only mode.
- On mobile, the product table scrolls sideways to reach the status and the actions.

---

## 16. Common interview questions, short answers

- **Why an interceptor?** The token and the 401 handling are in one place instead of in every call.
- **Is the guard enough to protect the data?** No. Anyone can change code in their browser; the API verifies every request.
- **Why keep the filters in the URL?** The list can be shared, reloaded and linked from other screens, with no extra state to synchronize.
- **Why one form to create and edit?** The same rules and the same fixes in both screens.
- **Why load the report on demand?** Chart.js is only downloaded by whoever opens it.
- **Why no NgRx?** Each screen reads its own data and little is shared. A service with a signal is enough for the toast.
- **Why two charts and not one with two axes?** Units and dollars have different scales, and sharing a chart makes them easy to misread.
- **What would you improve?** Go zoneless, test every screen, add end-to-end tests, paginate in the API and deploy it.

# ShopMaker Website

A full-stack shop builder/e-commerce starter built with Django REST Framework, PostgreSQL, JWT auth, Pillow image uploads, Next.js, TypeScript, Tailwind CSS, and Bun.

## Folder Structure

```text
backend/
  manage.py
  pyproject.toml
  .env.example
  config/
    settings.py urls.py wsgi.py asgi.py pagination.py exceptions.py
  apps/
    users/ catalog/ cart/ coupons/ orders/ payments/ settings_app/
frontend/
  package.json
  .env.example
  next.config.ts
  src/
    app/
    components/
    lib/
    store/
```

## Backend Setup

```bash
cd backend
cp .env.example .env
# Create PostgreSQL database/user matching DATABASE_URL first.
uv sync
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py seed_demo
uv run python manage.py runserver
```

For quick local testing without PostgreSQL, set `DATABASE_URL=sqlite:///db.sqlite3` in `backend/.env` before running migrations.

## Frontend Setup

```bash
cd frontend
cp .env.example .env.local
bun install
bun run dev
```

Open `http://localhost:3000`. The frontend expects the backend API at `http://localhost:8000/api`.

## Auth Notes

The demo frontend stores JWT access/refresh tokens in `localStorage` for simplicity and explains that tradeoff in code structure. For a hardened production deployment, move tokens to secure, SameSite, httpOnly cookies via a backend cookie-auth facade or Next.js route handlers.

## API Endpoints

Auth:
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/logout/`
- `POST /api/auth/token/refresh/`
- `GET /api/auth/me/`

Catalog:
- `GET /api/categories/`
- `GET /api/categories/{slug}/`
- `GET /api/products/`
- `GET /api/products/{slug}/`
- `GET/POST/PATCH/DELETE /api/admin/categories/`
- `GET/POST/PATCH/DELETE /api/admin/products/`

Cart:
- `GET /api/cart/`
- `POST /api/cart/items/`
- `PATCH /api/cart/items/{id}/`
- `DELETE /api/cart/items/{id}/`
- `POST /api/cart/clear/`
- `POST /api/cart/sync/`
- `POST /api/cart/apply-coupon/`

Coupons:
- `GET/POST/PATCH/DELETE /api/admin/coupons/`

Orders:
- `POST /api/checkout/`
- `GET /api/orders/`
- `GET /api/orders/{id}/`
- `GET/PATCH /api/admin/orders/`

Payments:
- `GET /api/payment-methods/`
- `GET/POST/PATCH/DELETE /api/admin/payment-methods/`
- `POST /api/payments/mock/`

Settings:
- `GET /api/settings/`
- `GET/PATCH /api/admin/settings/`

OpenAPI:
- `GET /api/schema/`
- `GET /api/docs/`

## Admin Dashboard

Login with a Django staff/superuser account. The frontend admin dashboard uses the same JWT login and checks `is_staff` from `/api/auth/me/` before rendering admin tools.

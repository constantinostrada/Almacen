# 📦 Almacen

> Warehouse inventory management system built with **Next.js 14** (App Router) and **TypeScript**, following **Clean Architecture** principles.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Getting Started](#getting-started)
5. [Project Structure](#project-structure)
6. [Clean Architecture Layers](#clean-architecture-layers)
7. [REST API Reference](#rest-api-reference)
8. [Environment Variables](#environment-variables)
9. [Scripts](#scripts)
10. [Adding a Real Database](#adding-a-real-database)

---

## Overview

Almacen ("warehouse" in Spanish) is a production-ready boilerplate for managing product inventory. It demonstrates how to structure a Next.js full-stack application using Clean Architecture — keeping business rules completely isolated from framework and infrastructure concerns.

---

## Features

- 📋 List products with pagination
- ➕ Create products with SKU uniqueness enforcement
- ✏️ Update product details
- 📦 Adjust stock levels (add / remove)
- ⚠️ Low-stock alerts with configurable threshold
- 🗑️ Delete products
- 🌐 Server Components for zero-JS data fetching
- 🔌 REST API for programmatic access

---

## Tech Stack

| Concern | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (strict mode) |
| Styling | Plain CSS (no external UI lib) |
| Linting | ESLint + `@typescript-eslint` |
| Formatting | Prettier |
| Architecture | Clean Architecture |
| Default DB | In-memory (swap for Prisma / Drizzle) |

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9 (or pnpm / yarn)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.local.example .env.local

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

---

## Project Structure

```
almacen/
├── src/
│   ├── domain/                   # Business rules — zero dependencies
│   │   ├── entities/
│   │   │   ├── Product.ts
│   │   │   └── Category.ts
│   │   ├── value-objects/
│   │   │   ├── ProductId.ts
│   │   │   ├── StockQuantity.ts
│   │   │   └── Money.ts
│   │   ├── repositories/
│   │   │   ├── IProductRepository.ts
│   │   │   └── ICategoryRepository.ts
│   │   ├── services/
│   │   │   └── StockAlertService.ts
│   │   └── exceptions/
│   │       ├── DomainException.ts
│   │       ├── ProductNotFoundException.ts
│   │       └── InvalidStockQuantityException.ts
│   │
│   ├── application/              # Use cases — orchestrates domain
│   │   ├── dtos/
│   │   │   └── ProductDto.ts
│   │   ├── mappers/
│   │   │   └── ProductMapper.ts
│   │   └── use-cases/product/
│   │       ├── CreateProduct.ts
│   │       ├── GetProduct.ts
│   │       ├── ListProducts.ts
│   │       ├── UpdateProduct.ts
│   │       ├── AdjustStock.ts
│   │       ├── DeleteProduct.ts
│   │       └── GetLowStockProducts.ts
│   │
│   ├── infrastructure/           # I/O implementations
│   │   ├── repositories/
│   │   │   ├── InMemoryProductRepository.ts
│   │   │   └── InMemoryCategoryRepository.ts
│   │   └── container.ts          # Dependency injection wiring
│   │
│   ├── interfaces/               # HTTP helpers (thin adapters)
│   │   └── http/helpers/
│   │       ├── apiResponse.ts
│   │       └── parseBody.ts
│   │
│   └── app/                      # Next.js App Router
│       ├── layout.tsx
│       ├── page.tsx              # Dashboard
│       ├── globals.css
│       ├── not-found.tsx
│       ├── products/
│       │   ├── page.tsx          # Product list
│       │   ├── low-stock/page.tsx
│       │   └── [id]/page.tsx     # Product detail
│       └── api/products/
│           ├── route.ts          # GET /list, POST /create
│           ├── low-stock/route.ts
│           └── [id]/
│               ├── route.ts      # GET, PUT, DELETE
│               └── stock/route.ts # PATCH stock
│
├── CLAUDE.md                     # Architecture contract (do not modify)
├── architecture.json             # Machine-readable layer rules
├── next.config.ts
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
└── package.json
```

---

## Clean Architecture Layers

Almacen is structured around four concentric layers. **Dependencies only point inward.**

```
  ┌──────────────────────────────────────────────┐
  │  interfaces  (HTTP handlers, pages)          │
  │  ┌────────────────────────────────────────┐  │
  │  │  application  (use cases, DTOs)        │  │
  │  │  ┌──────────────────────────────────┐  │  │
  │  │  │  domain  (entities, rules)       │  │  │
  │  │  └──────────────────────────────────┘  │  │
  │  └────────────────────────────────────────┘  │
  │                                              │
  │  infrastructure  (DB, APIs) ──► application  │
  └──────────────────────────────────────────────┘
```

### `src/domain/`
The heart of the application. Contains **Entities**, **Value Objects**, **Repository Interfaces**, **Domain Services**, and **Domain Exceptions**. This layer has **zero external dependencies** — no framework, no ORM, no HTTP client.

### `src/application/`
Orchestrates the domain to fulfil use cases. Each use case is a single class with an `execute(dto)` method. Use cases receive their dependencies via constructor injection and return **DTOs**, never raw domain entities.

### `src/infrastructure/`
Implements the interfaces defined in the domain. Currently uses in-memory maps — swap these for a Prisma, Drizzle, or any other adapter without touching application or domain code.

### `src/interfaces/`
Entry points into the application. Route handlers validate input, call use cases, and serialise output. No business logic lives here.

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List products (paginated) |
| `POST` | `/api/products` | Create a product |
| `GET` | `/api/products/:id` | Get product by ID |
| `PUT` | `/api/products/:id` | Update product name/description |
| `DELETE` | `/api/products/:id` | Delete a product |
| `PATCH` | `/api/products/:id/stock` | Adjust stock (delta) |
| `GET` | `/api/products/low-stock` | List low-stock products |

### Example: Create a product

```bash
curl -X POST http://localhost:3000/api/products \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Widget Pro",
    "description": "A high-quality widget",
    "sku": "WGT-001",
    "priceAmountInCents": 2999,
    "priceCurrency": "USD",
    "initialStockQuantity": 100
  }'
```

### Example: Adjust stock

```bash
curl -X PATCH http://localhost:3000/api/products/<id>/stock \
  -H 'Content-Type: application/json' \
  -d '{ "quantityDelta": -10 }'
```

---

## Environment Variables

Copy `.env.local.example` to `.env.local`:

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public base URL | `http://localhost:3000` |
| `DATABASE_URL` | DB connection string (for future use) | — |
| `NEXT_PUBLIC_DEFAULT_PAGE_SIZE` | Items per page | `20` |

---

## Scripts

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
npm run lint:fix     # Auto-fix ESLint issues
npm run format       # Format with Prettier
npm run format:check # Check formatting
npm run type-check   # Run tsc (no emit)
```

---

## Adding a Real Database

1. Install your ORM: `npm install prisma @prisma/client`
2. Define your schema in `prisma/schema.prisma`
3. Create `src/infrastructure/repositories/PrismaProductRepository.ts` implementing `IProductRepository`
4. Update `src/infrastructure/container.ts` to use `PrismaProductRepository` instead of `InMemoryProductRepository`

No domain or application code changes required. ✅

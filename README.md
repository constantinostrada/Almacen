# 📦 Almacen

> Sistema de gestión de inventario de almacén construido con **Next.js 14** (App Router) y **TypeScript**, aplicando principios de **Clean Architecture**.

---

## Tabla de Contenidos

1. [Descripción general](#descripción-general)
2. [Características](#características)
3. [Stack tecnológico](#stack-tecnológico)
4. [Setup](#setup)
5. [Estructura de carpetas](#estructura-de-carpetas)
6. [Diseño — Clean Architecture](#diseño--clean-architecture)
7. [API REST](#api-rest)
8. [Variables de entorno](#variables-de-entorno)
9. [Scripts disponibles](#scripts-disponibles)
10. [Agregar una base de datos real](#agregar-una-base-de-datos-real)

---

## Descripción general

**Almacen** es un boilerplate de producción para gestionar inventario de productos. Demuestra cómo estructurar una aplicación full-stack en Next.js usando Clean Architecture, manteniendo las reglas de negocio completamente aisladas de los detalles de framework e infraestructura.

El proyecto sirve tanto como aplicación funcional (dashboard web + REST API) como referencia arquitectónica: cada carpeta tiene un contrato explícito en su `CLAUDE.md` y las reglas de dependencia entre capas están codificadas en `architecture.json`.

---

## Características

- 📋 Listado de productos con paginación
- ➕ Creación de productos con validación de unicidad de SKU
- ✏️ Actualización de nombre y descripción
- 📦 Ajuste de stock (suma / resta con validación de invariantes)
- ⚠️ Alertas de stock bajo con umbral configurable
- 🗑️ Eliminación de productos
- 🌐 Server Components para fetching de datos sin JS en el cliente
- 🔌 REST API para acceso programático

---

## Stack tecnológico

| Área | Tecnología |
|---|---|
| Framework | [Next.js 14](https://nextjs.org) — App Router |
| Lenguaje | [TypeScript 5](https://www.typescriptlang.org) — modo estricto |
| Estilos | CSS plano (sin librería de UI externa) |
| Linting | [ESLint 8](https://eslint.org) + `@typescript-eslint` + `eslint-plugin-import` |
| Formateo | [Prettier 3](https://prettier.io) |
| Arquitectura | Clean Architecture (4 capas) |
| Persistencia actual | In-memory (listo para reemplazar con Prisma / Drizzle) |
| Runtime | Node.js ≥ 18 |

---

## Setup

### Prerrequisitos

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x (o pnpm / yarn)

### Instalación

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd almacen

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.local.example .env.local
# Editar .env.local con los valores correspondientes

# 4. Iniciar el servidor de desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) para ver el dashboard.

---

## Estructura de carpetas

```
almacen/
│
├── src/
│   │
│   ├── domain/                        # Capa de Dominio — reglas de negocio puras
│   │   ├── entities/
│   │   │   ├── Product.ts             # Entidad principal (identidad por ProductId)
│   │   │   └── Category.ts
│   │   ├── value-objects/
│   │   │   ├── ProductId.ts           # Envuelve UUID con semántica de dominio
│   │   │   ├── StockQuantity.ts       # Valida que cantidad ≥ 0
│   │   │   └── Money.ts               # Monto en centavos + código ISO 4217
│   │   ├── repositories/              # Interfaces (contratos), no implementaciones
│   │   │   ├── IProductRepository.ts
│   │   │   └── ICategoryRepository.ts
│   │   ├── services/
│   │   │   └── StockAlertService.ts   # Lógica que abarca múltiples entidades
│   │   └── exceptions/
│   │       ├── DomainException.ts
│   │       ├── ProductNotFoundException.ts
│   │       └── InvalidStockQuantityException.ts
│   │
│   ├── application/                   # Capa de Aplicación — orquesta el dominio
│   │   ├── dtos/
│   │   │   └── ProductDto.ts          # Contratos de entrada/salida de casos de uso
│   │   ├── mappers/
│   │   │   └── ProductMapper.ts       # Dominio ↔ DTO
│   │   └── use-cases/product/         # Un archivo por caso de uso
│   │       ├── CreateProduct.ts
│   │       ├── GetProduct.ts
│   │       ├── ListProducts.ts
│   │       ├── UpdateProduct.ts
│   │       ├── AdjustStock.ts
│   │       ├── DeleteProduct.ts
│   │       └── GetLowStockProducts.ts
│   │
│   ├── infrastructure/                # Capa de Infraestructura — implementaciones de I/O
│   │   ├── repositories/
│   │   │   ├── InMemoryProductRepository.ts
│   │   │   └── InMemoryCategoryRepository.ts
│   │   └── container.ts              # Único punto de inyección de dependencias
│   │
│   ├── interfaces/                    # Capa de Interfaces — adaptadores de entrada
│   │   └── http/
│   │       ├── container.ts           # Factories de casos de uso para rutas
│   │       └── helpers/
│   │           ├── apiResponse.ts     # ok(), created(), handleError()
│   │           └── parseBody.ts       # Parseo y validación de body JSON
│   │
│   └── app/                           # Next.js App Router (convención del framework)
│       ├── layout.tsx                 # Layout raíz
│       ├── page.tsx                   # Dashboard principal
│       ├── globals.css
│       ├── not-found.tsx
│       ├── products/
│       │   ├── page.tsx               # Listado paginado (Server Component)
│       │   ├── low-stock/page.tsx     # Vista de stock bajo
│       │   └── [id]/page.tsx          # Detalle de producto
│       └── api/products/              # Route Handlers (capa interfaces dentro de app/)
│           ├── route.ts               # GET /list · POST /create
│           ├── low-stock/route.ts     # GET /low-stock
│           └── [id]/
│               ├── route.ts           # GET · PUT · DELETE
│               └── stock/route.ts     # PATCH stock
│
├── CLAUDE.md                          # Contrato de arquitectura para agentes de IA
├── architecture.json                  # Reglas de capas legibles por máquina
├── next.config.ts
├── tsconfig.json                      # Path aliases: @/domain, @/application, etc.
├── .eslintrc.json
├── .prettierrc
├── .env.local.example
└── package.json
```

---

## Diseño — Clean Architecture

Almacen implementa los principios de **Clean Architecture** (Robert C. Martin) organizado en cuatro capas concéntricas. La regla fundamental es:

> **Las dependencias sólo apuntan hacia adentro.**

```
  ┌──────────────────────────────────────────────────────┐
  │  interfaces  (HTTP handlers, páginas Next.js)        │
  │  ┌──────────────────────────────────────────────┐    │
  │  │  application  (casos de uso, DTOs, mappers)  │    │
  │  │  ┌──────────────────────────────────────┐    │    │
  │  │  │  domain  (entidades, value objects,  │    │    │
  │  │  │           servicios, repositorios)   │    │    │
  │  │  └──────────────────────────────────────┘    │    │
  │  └──────────────────────────────────────────────┘    │
  │                                                      │
  │  infrastructure  (repositorios concretos, DB)        │
  │       └──────────────────────► application/domain    │
  └──────────────────────────────────────────────────────┘
```

### Principios clave

#### 1. La Regla de Dependencia
Ninguna capa interna puede conocer nada de una capa externa. El código fuente sólo puede referenciar hacia adentro:

```
interfaces → application → domain
infrastructure → application → domain
```

#### 2. `src/domain/` — El núcleo de negocio
- **Cero dependencias externas**: sin framework, sin ORM, sin HTTP.
- Las **Entidades** protegen sus propios invariantes en el constructor y en sus métodos (e.g., `Product.removeStock()` lanza excepción si no hay stock suficiente).
- Los **Value Objects** son inmutables; la igualdad es por valor, no por referencia (e.g., `Money`, `StockQuantity`).
- Las **interfaces de repositorio** (`IProductRepository`) describen *qué* operaciones existen, nunca *cómo* se implementan.
- Los **Domain Services** encapsulan lógica que involucra múltiples entidades (e.g., `StockAlertService`).

#### 3. `src/application/` — Orquestación
- Cada **caso de uso** es una clase con un único método `execute(dto)`.
- Recibe sus dependencias por constructor (**Dependency Injection**).
- Retorna **DTOs** — nunca entidades de dominio directamente.
- No sabe qué base de datos se usa ni qué framework sirve las requests.

#### 4. `src/infrastructure/` — Implementaciones de I/O
- Implementa las interfaces definidas en `domain/`.
- Actualmente usa repositorios en memoria (`InMemoryProductRepository`).
- El archivo `container.ts` es el **único lugar** donde se instancian dependencias concretas y se inyectan en los casos de uso. Cambiar de in-memory a Prisma sólo requiere modificar este archivo.

#### 5. `src/interfaces/` — Adaptadores de entrada
- Los route handlers son **delgados**: validan input → invocan caso de uso → serializan output.
- Sin lógica de negocio. Las reglas se validan en el dominio.
- Los errores de dominio se traducen a códigos HTTP aquí (no en el dominio ni en la aplicación).

### Patrones prohibidos

| ❌ Prohibido | ✅ Correcto |
|---|---|
| Importar infraestructura desde dominio | Dominio define interfaces; infraestructura las implementa |
| Lógica de negocio en controllers | Mover la lógica al dominio o caso de uso |
| Caso de uso que depende de otro caso de uso | Extraer lógica compartida a un servicio de dominio |
| Retornar entidades de dominio desde un caso de uso | Usar DTOs como contrato de salida |
| `any` como atajo en contratos entre capas | Tipos explícitos en todas las interfaces |

### Reglas de importación por capa

Las reglas están codificadas en `architecture.json` y son la referencia canónica:

| Capa | Puede importar desde | No puede importar desde |
|---|---|---|
| `domain` | `domain` | `application`, `infrastructure`, `interfaces` |
| `application` | `domain`, `application` | `infrastructure`, `interfaces` |
| `infrastructure` | `domain`, `application`, `infrastructure` | `interfaces` |
| `interfaces` | `application`, `interfaces` | `domain`, `infrastructure` |

---

## API REST

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/products` | Listar productos (paginado) |
| `POST` | `/api/products` | Crear un producto |
| `GET` | `/api/products/:id` | Obtener producto por ID |
| `PUT` | `/api/products/:id` | Actualizar nombre / descripción |
| `DELETE` | `/api/products/:id` | Eliminar un producto |
| `PATCH` | `/api/products/:id/stock` | Ajustar stock (delta positivo o negativo) |
| `GET` | `/api/products/low-stock` | Listar productos con stock bajo |

### Crear un producto

```bash
curl -X POST http://localhost:3000/api/products \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Widget Pro",
    "description": "Un widget de alta calidad",
    "sku": "WGT-001",
    "priceAmountInCents": 2999,
    "priceCurrency": "USD",
    "initialStockQuantity": 100
  }'
```

### Ajustar stock

```bash
# Restar 10 unidades
curl -X PATCH http://localhost:3000/api/products/<id>/stock \
  -H 'Content-Type: application/json' \
  -d '{ "quantityDelta": -10 }'
```

---

## Variables de entorno

Copiar `.env.local.example` a `.env.local` y completar los valores:

```bash
cp .env.local.example .env.local
```

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | URL pública de la aplicación | `http://localhost:3000` |
| `DATABASE_URL` | Cadena de conexión a la base de datos (uso futuro) | — |
| `NEXT_PUBLIC_DEFAULT_PAGE_SIZE` | Ítems por página | `20` |

> **Importante:** nunca commitear `.env.local`. Ya está incluido en `.gitignore`.

---

## Scripts disponibles

```bash
npm run dev           # Servidor de desarrollo en http://localhost:3000
npm run build         # Build de producción (falla si hay errores de tipos o lint)
npm run start         # Servidor de producción (requiere build previo)
npm run lint          # Ejecuta ESLint sobre src/
npm run lint:fix      # Corrige automáticamente errores de ESLint
npm run format        # Formatea con Prettier
npm run format:check  # Verifica formato sin modificar archivos
npm run type-check    # Corre tsc --noEmit (type checking sin compilar)
```

---

## Agregar una base de datos real

El diseño está preparado para el swap sin tocar dominio ni aplicación:

```bash
# 1. Instalar el ORM de preferencia
npm install prisma @prisma/client

# 2. Inicializar Prisma
npx prisma init
```

```
# 3. Definir el schema en prisma/schema.prisma
# 4. Crear la implementación del repositorio:
src/infrastructure/repositories/PrismaProductRepository.ts
# → implementa IProductRepository usando PrismaClient

# 5. Actualizar el contenedor de dependencias:
src/infrastructure/container.ts
# → reemplazar InMemoryProductRepository por PrismaProductRepository
```

Ningún archivo en `domain/` o `application/` necesita modificación. ✅

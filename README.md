# CubiculoApp

Aplicación móvil full-stack para la gestión de cubiculos universitarios. Administra préstamos de juegos de mesa, impresiones de documentos, una tienda de productos y el personal, todo desde un solo lugar.

---

## Features

- **Préstamo de Juegos** — Catálogo de juegos, registro de préstamos/devoluciones, control de inventario por cubículo
- **Impresión de Documentos** — Saldo de impresiones gratuitas por período, registro de impresiones pagadas
- **Tienda de Productos** — Catálogo de productos, registro de ventas, caja (apertura/cierre automático)
- **Gestión de Personal** — Registro de asistencia, asignación de cubiculos, roles y permisos
- **Dashboard en Tiempo Real** — Métricas, alertas críticas, acciones rápidas
- **Multi-Cubiculo** — Soporte para múltiples ubicaciones, cada una con sus propios servicios habilitados/deshabilitados
- **Escaneo OCR** — Escanear matrícula desde credencial universitaria con la cámara
- **Códigos QR** — Generación y escaneo de QR para identificación de estudiantes

---

## Tech Stack

### Mobile

| Tecnología | Versión |
|------------|---------|
| React Native CLI | 0.74.1 |
| TypeScript | 5.0.4 |
| React Navigation | v6 |
| Zustand | 4.5 |
| Axios | 1.7 |
| React Native Paper | 5.12 |
| React Hook Form + Zod | 7.51 / 3.23 |

### Backend

| Tecnología | Versión |
|------------|---------|
| FastAPI | 0.110+ |
| Python | 3.12 |
| SQLAlchemy 2.x | Async con asyncpg |
| PostgreSQL | Neon (serverless) |
| Alembic | 1.13+ |
| Cloudinary | Almacenamiento de archivos |
| Resend | Envío de emails |

### Infraestructura

| Servicio | Propósito |
|----------|-----------|
| DigitalOcean VPS | Backend en producción (2 droplets) |
| Neon | Base de datos PostgreSQL serverless |
| Cloudinary | Imágenes, videos y PDFs |
| Resend | Emails de verificación y recuperación |
| GitHub Actions | CI/CD automatizado |

---

## Quick Start

```bash
# Clonar
git clone https://github.com/TU_USUARIO/cubiculoApp.git
cd cubiculoApp

# Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Editar con tus valores
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Frontend (otra terminal)
cd ..
bun install
cp .env.example .env  # Editar REACT_APP_API_URL
bun run android
```

> Ver guía completa en [docs/SETUP.md](docs/SETUP.md)

---

## Estructura del Proyecto

```
cubiculoApp/
├── src/                    # Código fuente React Native
│   ├── navigation/         # React Navigation (Auth, Student, Admin)
│   ├── screens/            # 28 pantallas organizadas por módulo
│   ├── services/           # Capa de comunicación con API (Axios)
│   ├── store/              # Estado global (Zustand)
│   ├── components/         # Componentes reutilizables
│   ├── hooks/              # Custom hooks
│   ├── types/              # Tipos TypeScript
│   └── utils/              # Utilidades (storage, cache, errores)
│
├── backend/
│   ├── app/
│   │   ├── core/           # Config, database, security
│   │   ├── models/         # Modelos SQLAlchemy (13 tablas)
│   │   ├── schemas/        # Schemas Pydantic (request/response)
│   │   ├── routers/        # Endpoints REST (10 routers, ~60 endpoints)
│   │   ├── services/       # Lógica de negocio
│   │   └── dependencies/   # Auth, roles, cubiculo header
│   ├── migrations/         # Alembic (13 versiones)
│   └── tests/              # Tests pytest
│
├── docs/                   # Documentación completa
└── .github/workflows/      # CI/CD (deploy a VPS)
```

---

## Documentación

| Documento | Descripción |
|-----------|-------------|
| [docs/SETUP.md](docs/SETUP.md) | Instalación y configuración del entorno de desarrollo |
| [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md) | Referencia completa de variables de entorno |
| [docs/BUILD.md](docs/BUILD.md) | Generación de APKs firmados y bundle AAB |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deploy del backend a producción (VPS, Docker, CI/CD) |
| [docs/API.md](docs/API.md) | Documentación completa de la API REST |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Guía de desarrollo, conventions y testing |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Cómo contribuir al proyecto |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Arquitectura del sistema y modelo de datos |
| [REVIEW.md](REVIEW.md) | Revisión técnica con bugs conocidos y mejoras |

---

## Roles

| Rol | Permisos |
|-----|----------|
| **Student** | Ver catálogo de juegos, solicitar préstamos, ver saldo de impresiones, ver productos |
| **Admin** | Gestionar inventario, registrar préstamos/ventas/impresiones, ver reportes, administrar su cubículo |
| **Super Admin** | Todo lo del admin + crear cubiculos, asignar admins, gestionar todos los cubiculos |

---

## Licencia

Por definir.

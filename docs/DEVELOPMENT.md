# Guía de Desarrollo

Conventions, testing, debugging y flujos de trabajo para CubiculoApp.

---

## Estructura del Código

### Frontend — Convenciones

| Categoría | Convención |
|-----------|-----------|
| **Archivos** | PascalCase para componentes (`GameCatalogScreen.tsx`), camelCase para utilidades (`catalogCache.ts`) |
| **Componentes** | Un componente por archivo, nombre del archivo = nombre del componente |
| **Screens** | Sufijo `Screen` al final (`LoginScreen.tsx`, `InventoryScreen.tsx`) |
| **Services** | Sufijo `Service` (`authService.ts`, `gamesService.ts`) |
| **Stores** | Prefijo `use` (`useAuthStore.ts`, `useCubiculoStore.ts`) |
| **Types** | Sufijo `.types.ts` (`auth.types.ts`, `games.types.ts`) |
| **Hooks** | Prefijo `use` (`useDashboardData.ts`) |

### Backend — Convenciones

| Categoría | Convención |
|-----------|-----------|
| **Archivos** | snake_case (`auth_service.py`, `games_router.py`) |
| **Modelos** | Singular, PascalCase (`User`, `GameLoan`, `CashRegister`) |
| **Schemas** | Sufijo `Create`, `Update`, `Out` (`GameCreate`, `GameUpdate`, `GameOut`) |
| **Endpoints** | Plural para colecciones (`/games`, `/users`), singular para resources (`/games/{id}`) |
| **Services** | Sufijo `_service` (`auth_service.py`, `printing_service.py`) |

---

## Testing

### Backend — pytest

```bash
cd backend

# Ejecutar todos los tests
pytest

# Con cobertura de código
pytest --cov=app

# Tests de un módulo específico
pytest tests/test_auth.py
pytest tests/test_games.py

# Ver output detallado
pytest -v

# Ejecutar un test específico
pytest tests/test_auth.py::test_register_user -v
```

**Configuración:** `backend/pytest.ini`

```ini
[pytest]
asyncio_mode = auto
```

**Fixture principal:** `backend/tests/conftest.py`
- Crea cliente HTTP asíncrono con `httpx.AsyncClient`
- Base de datos SQLite en memoria para aislamiento
- Headers de autenticación para tests de admin

**Estructura de tests:**

```python
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_register_user(client: AsyncClient):
    response = await client.post("/auth/register", json={
        "name": "Test User",
        "email": "test@alm.buap.mx",
        "password": "TestPass123",
        "student_id": "202329205"
    })
    assert response.status_code == 202
```

### Frontend — (pendiente de implementar)

No hay tests frontend actualmente. Stack recomendado:

| Herramienta | Uso |
|-------------|-----|
| **Jest** | Test runner |
| **React Native Testing Library** | Testing de componentes |
| **MSW** | Mock de API para tests de services |

---

## Linting y Type Checking

### Frontend

```bash
# Verificar errores de TypeScript
bun run type-check

# Ejecutar ESLint
bun run lint
```

**Configuración TypeScript:** `tsconfig.json` (modo strict habilitado)

### Backend

```bash
cd backend

# No hay linter configurado actualmente
# Recomendación: agregar ruff o flake8
```

---

## Debugging

### Frontend

**React Native Debugger:**
1. Sacudir el dispositivo (o `adb shell input keyevent 82`)
2. Seleccionar "Debug"
3. Chrome DevTools se abrirá en `localhost:8081/debugger-ui`

**Logs útiles:**

```bash
# Metro Bundler logs
bun run start

# Android logs
adb logcat

# iOS logs
adb logcat | grep ReactNative
```

### Backend

**Uvicorn con debug:**

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --log-level debug
```

**Debugger con Python:**

```python
import pdb; pdb.set_trace()  # Python 3.12+
# O usar breakpoint() nativo
breakpoint()
```

**Logs de SQLAlchemy:**

```python
# En .env
# DATABASE_URL=...?echo=true
```

---

## Flujos de Trabajo

### Feature nueva (Frontend)

1. Crear branch: `git checkout -b feature/nombre-feature`
2. Crear tipos en `src/types/`
3. Crear service en `src/services/`
4. Crear/actualizar store en `src/store/` (si aplica)
5. Crear screen en `src/screens/`
6. Agregar navegación en `src/navigation/`
7. Probar en dispositivo/emulador
8. Verificar types: `bun run type-check`
9. Verificar lint: `bun run lint`
10. Crear PR

### Feature nueva (Backend)

1. Crear branch: `git checkout -b feature/nombre-feature`
2. Crear modelo en `backend/app/models/`
3. Crear schema en `backend/app/schemas/`
4. Crear service en `backend/app/services/`
5. Crear router en `backend/app/routers/`
6. Crear migración: `alembic revision --autogenerate -m "descripcion"`
7. Ejecutar migración: `alembic upgrade head`
8. Escribir tests en `backend/tests/`
9. Ejecutar tests: `pytest`
10. Crear PR

### Arreglar bug

1. Crear branch: `git checkout -b fix/nombre-bug`
2. Reproducir el bug
3. Escribir test que falle (si aplica)
4. Implementar fix
5. Verificar que el test pasa
6. Ejecutar todos los tests: `pytest` (backend) / `bun run type-check` (frontend)
7. Crear PR

---

## Variables de Entorno en Desarrollo

### Frontend (.env)

```env
REACT_APP_API_URL=http://localhost:8000
```

### Backend (.env)

```env
SECRET_KEY=dev_secret_key_12345
DEBUG=true
DATABASE_URL=postgresql+asyncpg://user:pass@localhost/cubiculodb
ALLOWED_ORIGINS=["http://localhost:8081"]
```

---

## Comandos Útiles

```bash
# Frontend
bun run android          # Ejecutar en Android
bun run ios              # Ejecutar en iOS
bun run start            # Solo Metro Bundler
bun run start --reset-cache  # Metro sin cache
bun run lint             # Verificar código
bun run type-check       # Verificar tipos
bun run apk              # Build release
bun run apk:clean        # Limpiar build

# Backend
uvicorn app.main:app --reload                    # Desarrollo
pytest                                           # Tests
pytest --cov=app                                 # Tests con cobertura
alembic revision --autogenerate -m "msg"         # Nueva migración
alembic upgrade head                             # Aplicar migraciones
alembic downgrade -1                             # Revertir última migración

# Git
git log --oneline -10    # Últimos 10 commits
git diff                 # Cambios sin stagear
git stash                # Guardar cambios temporalmente
git stash pop            # Recuperar cambios
```

---

## Siguiente paso

- [CONTRIBUTING.md](../CONTRIBUTING.md) — Cómo contribuir al proyecto
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) — Errores comunes

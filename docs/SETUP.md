# Guía de Instalación y Configuración

Paso a paso para tener CubiculoApp funcionando en tu máquina.

---

## Prerequisitos

### Herramientas obligatorias

| Herramienta | Versión mínima | Verificar | Instalar |
|-------------|---------------|-----------|----------|
| **Node.js** | 18+ | `node --version` | https://nodejs.org |
| **Bun** | 1.0+ | `bun --version` | `curl -fsSL https://bun.sh/install \| bash` |
| **Java JDK** | 17 | `java --version` | https://adoptium.net |
| **Python** | 3.12+ | `python3 --version` | https://python.org |
| **Android Studio** | Última | N/A | https://developer.android.com/studio |

### Para desarrollo iOS (solo macOS)

| Herramienta | Versión mínima | Verificar |
|-------------|---------------|-----------|
| **Xcode** | 15+ | `xcodebuild -version` |
| **CocoaPods** | 1.14+ | `pod --version` |

### Servicios externos (opcionales para desarrollo)

| Servicio | Uso | Gratis |
|----------|-----|--------|
| [Neon](https://neon.tech) | PostgreSQL serverless | Sí (0.5 GB) |
| [Resend](https://resend.com) | Envío de emails | Sí (3000/mes) |
| [Cloudinary](https://cloudinary.com) | Almacenamiento de archivos | Sí (25 GB) |

---

## 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/cubiculoApp.git
cd cubiculoApp
```

---

## 2. Configurar el Backend

### 2.1 Crear entorno virtual

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
# .venv\Scripts\activate   # Windows
```

### 2.2 Instalar dependencias

```bash
pip install -r requirements.txt
```

### 2.3 Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` con tus valores. Mínimo para desarrollo:

```env
SECRET_KEY=mi_clave_secreta_desarrollo
DEBUG=true
DATABASE_URL=postgresql+asyncpg://user:pass@host/cubiculodb?sslmode=require
ALLOWED_ORIGINS=["http://localhost:8081"]
```

> Ver [ENVIRONMENT.md](./ENVIRONMENT.md) para la referencia completa de variables.

### 2.4 Ejecutar migraciones

```bash
alembic upgrade head
```

### 2.5 (Opcional) Cargar datos de prueba

```bash
python seed.py
```

### 2.6 Iniciar el backend

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Verificar: http://localhost:8000/health

Swagger UI (solo con `DEBUG=true`): http://localhost:8000/docs

---

## 3. Configurar el Frontend

### 3.1 Volver a la raíz del proyecto

```bash
cd ..
```

### 3.2 Instalar dependencias

```bash
bun install
```

### 3.3 Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env`:

```env
REACT_APP_API_URL=http://localhost:8000
```

### 3.4 Configurar Android

#### Instalar Android SDK (si no tienes Android Studio)

1. Abrir Android Studio
2. SDK Manager → instalar SDK 34, Build Tools 34.0.0, Intel x86 Atom_64 System Image
3. Aceptar licencias:

```bash
yes | sdkmanager --licenses
```

#### Configurar ANDROID_HOME

```bash
# Linux/macOS (~/.bashrc o ~/.zshrc)
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

#### Configurar un dispositivo

- **Emulador:** Android Studio → Device Manager → crear dispositivo virtual (API 34)
- **Dispositivo físico:** Habilitar "Desarrollador" → "Depuración USB"

### 3.5 Ejecutar la app

```bash
bun run android
```

Esto compilará el bundle JS, lo instalará en el dispositivo/emulador y abrirá la app.

---

## 4. Verificar que todo funciona

1. **Backend:** Abrir http://localhost:8000/health → `{"status": "ok"}`
2. **Frontend:** La app debe mostrar la pantalla de Login
3. **Registro:** Crear una cuenta con email `@alm.buap.mx` o `@alumno.buap.mx`
4. **Login:** Ingresar con las credenciales creadas

---

## Comandos rápidos

```bash
# Backend (desde backend/)
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Frontend (desde raíz)
bun run android          # Ejecutar en Android
bun run ios              # Ejecutar en iOS
bun run start            # Solo iniciar Metro Bundler
bun run lint             # Verificar código
bun run type-check       # Verificar tipos TypeScript

# Tests backend (desde backend/)
pytest                   # Ejecutar todos los tests
pytest --cov=app         # Con cobertura de código
pytest tests/test_auth.py  # Tests de un módulo específico
```

---

## Estructura de carpetas relevante

```
cubiculoApp/
├── .env                    ← Config frontend (crear desde .env.example)
├── src/                    ← Código fuente React Native
├── android/                ← Proyecto nativo Android
├── ios/                    ← Proyecto nativo iOS
└── backend/
    ├── .env                ← Config backend (crear desde .env.example)
    ├── .venv/              ← Entorno virtual Python
    ├── app/                ← Código fuente FastAPI
    ├── migrations/         ← Migraciones Alembic
    └── tests/              ← Tests pytest
```

---

## Problemas comunes

| Problema | Solución |
|----------|----------|
| `Metro bundler` no inicia | `bun run start --reset-cache` |
| `SDK not found` en Android | Verificar `ANDROID_HOME` y reiniciar terminal |
| Backend no conecta a DB | Verificar `DATABASE_URL` y que Neon esté activo |
| `Module not found` después de instalar paquete | `cd android && ./gradlew clean && cd .. && bun install` |
| Error de signing al generar APK | Ver [BUILD.md](./BUILD.md) |

---

## Siguiente paso

- [Guía de Desarrollo](./DEVELOPMENT.md) — conventions, testing, debugging
- [Guía de Build](./BUILD.md) — generar APKs firmados
- [Guía de Deployment](./DEPLOYMENT.md) — producir en VPS

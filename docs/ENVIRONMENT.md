# Variables de Entorno

Guía completa de todas las variables de entorno necesarias para CubiculoApp.

---

## Frontend (React Native)

**Archivo:** `.env` en la raíz del proyecto

| Variable | Descripción | Ejemplo | Requerida |
|----------|-------------|---------|-----------|
| `REACT_APP_API_URL` | URL base del backend API | `http://localhost:8000` | Sí |

### Ejemplo completo

```env
# Desarrollo local
REACT_APP_API_URL=http://localhost:8000

# Producción (Droplet primario)
# REACT_APP_API_URL=http://146.190.119.145:8085

# Producción (Droplet secundario)
# REACT_APP_API_URL=http://cubiculo-api.castelancarpinteyro.com
```

> **Nota:** La app permite alternar entre dos servidores de producción desde la interfaz de usuario (store `useServerStore`).

---

## Backend (FastAPI)

**Archivo:** `backend/.env`

### Seguridad

| Variable | Descripción | Ejemplo | Requerida |
|----------|-------------|---------|-----------|
| `SECRET_KEY` | Clave secreta para firmar JWTs. Usar una cadena aleatoria de al menos 32 caracteres | `mi_clave_super_secreta_12345678` | Sí |
| `DEBUG` | Habilita modo desarrollo (docs Swagger, ERRORES detallados) | `true` / `false` | No (default: `false`) |

### Base de Datos

| Variable | Descripción | Ejemplo | Requerida |
|----------|-------------|---------|-----------|
| `DATABASE_URL` | URL de conexión a PostgreSQL (con asyncpg) | `postgresql+asyncpg://user:pass@host/dbname` | Sí |

> **Neon:** La URL tiene el formato `postgresql+asyncpg://user:pass@ep-xxx.us-east-2.aws.neon.tech/dbname?sslmode=require`

### CORS

| Variable | Descripción | Ejemplo | Requerida |
|----------|-------------|---------|-----------|
| `ALLOWED_ORIGINS` | Orígenes permitidos. Acepta JSON array o CSV | `["http://localhost:3000"]` o `*` | No (default: `*`) |

### Impresión

| Variable | Descripción | Default | Requerida |
|----------|-------------|---------|-----------|
| `FREE_PRINTS_PER_PERIOD` | Impresiones gratuitas por período académico | `10` | No |
| `PAID_PRINT_PRICE` | Precio por hoja impresa (pagada) | `0.50` | No |

### Super Admin

| Variable | Descripción | Default | Requerida |
|----------|-------------|---------|-----------|
| `SUPER_ADMIN_ID` | Matrícula del usuario super administrador | `be202329205` | No |

### Email (Resend)

| Variable | Descripción | Ejemplo | Requerida |
|----------|-------------|---------|-----------|
| `RESEND_API_KEY` | API Key de Resend (https://resend.com) | `re_xxxxxxxxxxxxxxxxxxxxxxxx` | Sí* |
| `EMAIL_FROM` | Dirección de envío de emails | `cubiculoapp@alm.buap.mx` | No (default: `noreply@alm.buap.mx`) |
| `VERIFICATION_CODE_EXPIRE_MINUTES` | Minutos de validez del código de verificación | `15` | No (default: `15`) |

> *Sin `RESEND_API_KEY`, los emails se imprimen en consola (útil para desarrollo).

### Almacenamiento de Archivos (Cloudinary)

| Variable | Descripción | Ejemplo | Requerida |
|----------|-------------|---------|-----------|
| `CLOUDINARY_URL` | URL de conexión de Cloudinary | `cloudinary://api_key:api_secret@cloud_name` | No** |

> **Sin `CLOUDINARY_URL`, la funcionalidad de upload no estará disponible.

### Ejemplo completo del backend

```env
# === Seguridad ===
SECRET_KEY=cambia_esta_clave_super_secreta_en_produccion
DEBUG=true

# === Base de datos (Neon) ===
DATABASE_URL=postgresql+asyncpg://usuario:contraseña@ep-xxx.us-east-2.aws.neon.tech/cubiculodb?sslmode=require

# === CORS ===
ALLOWED_ORIGINS=["http://localhost:3000","http://localhost:8081"]

# === Impresión ===
FREE_PRINTS_PER_PERIOD=10
PAID_PRINT_PRICE=0.50

# === Super Admin ===
SUPER_ADMIN_ID=be202329205

# === Email (Resend) ===
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=cubiculoapp@alm.buap.mx

# === Cloudinary ===
CLOUDINARY_URL=cloudinary://123456789012345:abcdefg@mi-cloud
```

---

## Generar SECRET_KEY segura

```bash
# Linux/macOS
openssl rand -hex 32

# Python
python -c "import secrets; print(secrets.token_hex(32))"

# Node/Bun
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Resumen por entorno

| Variable | Desarrollo | Producción |
|----------|------------|------------|
| `DEBUG` | `true` | `false` |
| `SECRET_KEY` | Cualquier valor | Valor único y seguro |
| `DATABASE_URL` | Neon sandbox | Neon producción |
| `ALLOWED_ORIGINS` | `localhost` | Dominio real |
| `RESEND_API_KEY` | Opcional (print en consola) | Requerido |
| `CLOUDINARY_URL` | Opcional | Requerido |

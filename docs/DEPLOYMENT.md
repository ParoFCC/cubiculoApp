# Guía de Deployment

Deploy del backend de CubiculoApp a producción. Cubre VPS (DigitalOcean), Docker, Fly.io y CI/CD con GitHub Actions.

---

## Arquitectura de Producción

```
                    ┌─────────────────────┐
                    │   Mobile App (RN)   │
                    └─────────┬───────────┘
                              │ HTTPS
                    ┌─────────▼───────────┐
                    │   Reverse Proxy      │
                    │   (Nginx/Caddy)      │
                    └─────────┬───────────┘
                              │
              ┌───────────────┼───────────────┐
              │                               │
    ┌─────────▼───────────┐     ┌─────────────▼─────────┐
    │   Droplet Primario  │     │  Droplet Secundario    │
    │   146.190.119.145   │     │  cubiculo-api.cast...  │
    │   Puerto: 8085      │     │  Puerto: 8087          │
    └─────────┬───────────┘     └─────────────┬─────────┘
              │                               │
              └───────────────┬───────────────┘
                              │
                    ┌─────────▼───────────┐
                    │   Neon PostgreSQL   │
                    │   (Serverless)      │
                    └─────────────────────┘
```

### Servidores activos

| Nombre | IP/Dominio | Puerto | Usuario | Deploy path |
|--------|-----------|--------|---------|-------------|
| Primario | `146.190.119.145` | 8085 | `polo` | `/opt/cubiculo` |
| Secundario | `cubiculo-api.castelancarpinteyro.com` | 8087 | `cuboest` | `/opt/cubiculo` |

---

## 1. Deploy manual a VPS (DigitalOcean)

### Prerequisitos

- Acceso SSH al VPS
- Python 3.12+ instalado en el VPS
- Archivo `.env` configurado en el VPS

### Pasos

```bash
# 1. Conectar al VPS
ssh polo@146.190.119.145

# 2. Navegar al directorio de deploy
cd /opt/cubiculo

# 3. Activar entorno virtual
source .venv/bin/activate

# 4. Actualizar código
git pull origin main

# 5. Actualizar dependencias
pip install -r requirements.txt

# 6. Ejecutar migraciones
alembic upgrade head

# 7. Reiniciar el servicio
sudo systemctl restart cubiculo-backend

# 8. Verificar estado
sudo systemctl status cubiculo-backend
curl http://localhost:8085/health
```

---

## 2. Deploy con GitHub Actions (CI/CD)

### Flujo automático

El deploy se ejecuta automáticamente cuando se hace push a `main` con cambios en `backend/`:

1. GitHub Actions detecta el push
2. Copia los archivos al VPS via SCP
3. Instala dependencias y ejecuta migraciones
4. Reinicia el servicio systemd

### Secrets necesarios en GitHub

| Secret | Descripción |
|--------|-------------|
| `SSH_PASSWORD` | Password del usuario SSH en el VPS |
| `BACKEND_DEPLOY_PATH` | Ruta de deploy (ej: `/opt/cubiculo`) |

### Configurar secrets

1. Ir a GitHub → Repo → Settings → Secrets and variables → Actions
2. Agregar `SSH_PASSWORD` con el password del usuario SSH
3. Agregar `BACKEND_DEPLOY_PATH` con la ruta de deploy

### Deploy manual desde GitHub

1. Ir a GitHub → Actions → Deploy Backend
2. Click "Run workflow"
3. Seleccionar la rama `main`
4. Click "Run workflow"

---

## 3. Deploy con Docker

### Build de la imagen

```bash
cd backend
docker build -f Dockerfile.fly -t cubiculo-backend .
```

### Ejecutar el contenedor

```bash
docker run -d \
  --name cubiculo-backend \
  -p 8000:8000 \
  --env-file .env \
  --restart unless-stopped \
  cubiculo-backend
```

### Docker Compose (alternativa)

Crear `docker-compose.yml` en la raíz:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.fly
    ports:
      - "8000:8000"
    env_file:
      - ./backend/.env
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

```bash
docker compose up -d
```

---

## 4. Deploy con Fly.io

Fly.io es una alternativa a VPS con deploy simplificado.

### Instalar flyctl

```bash
curl -L https://fly.io/install.sh | sh
fly auth login
```

### Configurar la app

```bash
cd backend
fly launch
```

Esto usa `fly.toml` que ya está configurado.

### Variables de entorno en Fly.io

```bash
fly secrets set SECRET_KEY=tu_clave_secreta
fly secrets set DATABASE_URL=postgresql+asyncpg://...
fly secrets set RESEND_API_KEY=re_...
fly secrets set CLOUDINARY_URL=cloudinary://...
```

### Deploy

```bash
fly deploy
```

### Comandos útiles

```bash
fly status              # Estado de la app
fly logs                # Logs en tiempo real
fly ssh console         # SSH al contenedor
fly scale count 1       # Escalar a 1 instancia
fly scale count 0       # Pausar (auto-stop en fly.toml)
```

---

## 5. Systemd (servicio en VPS)

### Archivo de servicio

El CI/CD crea automáticamente el servicio. Para crearlo manualmente:

```bash
sudo tee /etc/systemd/system/cubiculo-backend.service > /dev/null <<EOF
[Unit]
Description=Cubiculo Backend API
After=network.target

[Service]
User=polo
Group=polo
WorkingDirectory=/opt/cubiculo
Environment=PYTHONUNBUFFERED=1
ExecStart=/opt/cubiculo/.venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8085
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable cubiculo-backend
sudo systemctl start cubiculo-backend
```

### Comandos de systemd

```bash
sudo systemctl status cubiculo-backend    # Ver estado
sudo systemctl restart cubiculo-backend   # Reiniciar
sudo systemctl stop cubiculo-backend      # Detener
sudo journalctl -u cubiculo-backend -f    # Ver logs en tiempo real
sudo journalctl -u cubiculo-backend --since "1 hour ago"  # Logs recientes
```

---

## 6. Reverse Proxy (Nginx)

### Configuración básica

```nginx
server {
    listen 80;
    server_name cubiculo-api.castelancarpinteyro.com;

    location / {
        proxy_pass http://127.0.0.1:8087;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Timeout para uploads grandes
        proxy_read_timeout 120s;
        proxy_send_timeout 120s;
        client_max_body_size 50M;
    }
}
```

### Habilitar HTTPS con Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d cubiculo-api.castelancarpinteyro.com
```

---

## 7. Monitoreo

### Health check

```bash
curl http://localhost:8085/health
# Respuesta: {"status": "ok", "checks": {"db": "ok", "cloudinary": "ok"}}
```

### Uptime Robot (gratis)

1. Crear cuenta en https://uptimerobot.com
2. Agregar monitor HTTP
3. URL: `http://146.190.119.145:8085/health`
4. Intervalo: 5 minutos
5. Alertas por email/Telegram

### Monitoreo de logs

```bash
# Logs de la app
sudo journalctl -u cubiculo-backend -f

# Logs de nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Uso de recursos
htop
df -h
free -m
```

---

## 8. Backups

### Base de datos (Neon)

Neon tiene backups automáticos. Para backup manual:

```bash
# Desde tu máquina local
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Restaurar
psql $DATABASE_URL < backup_20260427.sql
```

### Variables de entorno

Mantener una copia segura de `.env` (encriptada o en password manager).

---

## 9. Rollback

Si algo sale mal después del deploy:

```bash
# En el VPS
cd /opt/cubiculo

# Revertir a la versión anterior
git log --oneline -5  # Ver commits recientes
git checkout COMMIT_HASH
pip install -r requirements.txt
alembic downgrade -1  # Revertir última migración
sudo systemctl restart cubiculo-backend
```

---

## Siguiente paso

- [Documentación de API](./API.md) — Todos los endpoints disponibles
- [Guía de Desarrollo](./DEVELOPMENT.md) — Testing y debugging

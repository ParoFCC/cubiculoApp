# Guía de Desarrollo Local y Entornos

Guía completa para levantar el backend localmente, generar APKs para diferentes entornos, y conectar la app con un backend en la red local.

---

## 1. Backend Local para Red Local

### 1.1 Obtener IP local de tu máquina

**Linux:**
```bash
ip addr | grep "inet " | grep -v 127.0.0.1
# Ejemplo: inet 192.168.1.100/24
```

**macOS:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
# Ejemplo: inet 192.168.1.100 netmask 0xffffff00
```

**Windows:**
```cmd
ipconfig
# Buscar "IPv4 Address" en tu adaptador de red activo
```

### 1.2 Configurar el backend

Editar `backend/.env`:

```env
SECRET_KEY=mi_clave_secreta_desarrollo
DEBUG=true
DATABASE_URL=postgresql+asyncpg://user:pass@host/cubiculodb?sslmode=require
ALLOWED_ORIGINS=["http://localhost:8081","http://192.168.1.100:8000","http://192.168.1.*:8081"]
```

> **Importante:** Agregar la IP local a `ALLOWED_ORIGINS` para que el CORS permita conexiones desde otros dispositivos.

### 1.3 Iniciar el backend

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

El `--host 0.0.0.0` es clave: hace que el backend escuche en TODAS las interfaces de red, no solo localhost.

### 1.4 Verificar desde otro dispositivo

Desde otro dispositivo en la misma red:

```bash
curl http://192.168.1.100:8000/health
# Debería retornar: {"status": "ok", "checks": {"db": "ok", "cloudinary": "ok"}}
```

Si tienes problemas de CORS, verifica que la IP del cliente esté en `ALLOWED_ORIGINS`.

---

## 2. APKs para Dev/Producción

### Product Flavors

| Flavor | Application ID | DEV_MODE | Timeout | Uso |
|--------|---------------|----------|---------|-----|
| `prod` | `com.cubiculoapp` | false | 10s | Producción final |
| `dev` | `com.cubiculoapp.dev` | true | 15s | Desarrollo con UI de opciones |
| `local` | `com.cubiculoapp.local` | true | 20s | Backend en red local |

### Comandos de Build

```bash
# Producción (sin opciones de desarrollo)
bun run apk:prod

# Desarrollo (con tap×5 y Development Options)
bun run apk:dev

# Local (forzado a 192.168.1.100:8000)
bun run apk:local

# Instalar debug de desarrollo
bun run apk:dev:install

# Instalar debug local
bun run apk:local:install
```

### Generar APK sin keystore de producción

Por defecto, todos los flavors usan el `debug.keystore`. Para producción real, genera un keystore:

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore android/app/release.keystore \
  -alias cubiculoapp \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass TU_PASSWORD \
  -keypass TU_PASSWORD \
  -dname "CN=CubiculoApp, O=TU_ORGANIZACION, L=CIUDAD, ST=ESTADO, MX"
```

Luego actualiza `android/app/build.gradle` para usar el keystore de release.

---

## 3. APKs con Backend Local en Red Local

### Opción A: Usar flavor "local"

```bash
bun run apk:local
```

El flavor `local` viene preconfigurado para `http://192.168.1.100:8000`. Si tu IP es diferente:

1. Editar `android/app/build.gradle`:
```groovy
local {
    buildConfigField "String", "FORCED_SERVER_URL", '"http://TU_IP:8000"'
}
```

2. Rebuild:
```bash
bun run apk:local
```

### Opción B: Forzar URL específica desde gradle.properties

1. Editar `android/gradle.properties`:
```properties
FORCED_SERVER_URL=http://192.168.1.50:8000
```

2. Build:
```bash
cd android && ./gradlew assembleDevRelease
```

> **Nota:** `FORCED_SERVER_URL` tiene prioridad sobre cualquier configuración en la app.

### Opción C: Usar Development Options en la app

1. Instalar el flavor `dev`:
```bash
bun run apk:dev:install
```

2. Abrir la app
3. Tap 5 veces en el logo de CubiculoApp en la pantalla de login
4. Aparecerá un toast: "Modo desarrollo activado"
5. Ir a Settings → Opciones de Desarrollo
6. Seleccionar servidor "Local" o "Custom"
7. Si es "Custom", ingresar la IP con el autoacompletado (192.168.1.___)

---

## 4. Indicadores de Entorno

### Environment Banner (parte superior)

La app muestra una barra en la parte superior cuando NO está en producción:

| Color | Entorno | Texto |
|-------|---------|-------|
| 🟡 Amarillo | Desarrollo | `DESARROLLO — url-del-servidor` |
| 🔵 Azul | Local | `LOCAL — 192.168.1.100:8000` |
| 🟣 Púrpura | Custom | `PERSONALIZADO — url-custom` |
| (oculto) | Producción | (sin banner) |

### Health Indicator (punto en header)

Punto de color en la esquina superior derecha:

| Color | Estado | Significado |
|-------|--------|-------------|
| 🟢 Verde | OK | Servidor respondiendo (< 2s) |
| 🟡 Amarillo | Lento | Servidor respondiendo pero lento (> 2s) |
| 🔴 Rojo | Error | Servidor no disponible |
| ⚪ Gris | Pendiente | Aún no se ha verificado |

Al tocar el punto se muestra el tiempo de respuesta.

### Offline Banner (debajo del Environment Banner)

Aparece cuando hay errores de conexión:

| Color | Tipo de Error | Acción Sugerida |
|-------|---------------|-----------------|
| 🔴 Rojo | Sin conexión | Verifica tu internet |
| 🟡 Amarillo | Timeout | Reintenta o usa otro servidor |
| 🟠 Naranja | Error SSL | Cambia de servidor o contacta al admin |

Al tocar se muestra un diagnóstico detallado con opción de copiar el reporte.

---

## 5. Diagnóstico de Conexión

### Test Connection

En Development Options, toca "Test Connection" para verificar:
- Si el servidor responde
- Tiempo de respuesta
- Estado de DB y Cloudinary

### Diagnóstico Completo

Toca "Diagnóstico" para ver el estado de TODOS los servidores configurados:
- Producción 1 (castelancarpinteyro)
- Producción 2 (psic-danieladiaz)
- Local/Custom (si está configurado)

Cada servidor muestra:
- Estado (OK/Error/Degradado)
- Tiempo de respuesta
- Estado de DB y Cloudinary

### Copiar Reporte

Desde el OfflineBanner o el Diagnóstico, puedes copiar un reporte completo para enviar al administrador:

```
=== Diagnóstico de Conexión ===
Fecha: 2026-04-27T10:30:00.000Z
Servidor actual: castcarp

Resultados:
• cubiculo-api.castelancarpinteyro.com: ok (250ms) — DB: ok, Cloudinary: ok
• cubiculo.psic-danieladiaz.com: error (timeout) — DB: unreachable, Cloudinary: unreachable

Health status: ok
Último check: 2026-04-27T10:29:30.000Z
```

---

## 6. Errores Comunes y Soluciones

### SSL Expirado

**Síntoma:** Banner naranja "Error de certificado SSL"

**Solución:**
1. Verificar certificado en el servidor:
   ```bash
   openssl s_client -connect dominio:443 -showcerts
   ```
2. Renovar certificado si es necesario
3. Mientras tanto, usar el otro servidor desde Development Options
4. Copiar diagnóstico y enviar al administrador

### Timeout (>10s)

**Síntoma:** Banner amarillo "Servidor lento"

**Solución:**
1. Verificar carga del servidor: `htop` o `docker stats`
2. Aumentar timeout en Development Options (hasta 60s)
3. Cambiar a otro servidor
4. Verificar ancho de banda de la red

### Servidor Caído

**Síntoma:** Banner rojo "Sin conexión"

**Solución:**
1. Verificar servidor: `curl http://IP:8085/health`
2. Verificar firewall: `sudo ufw status`
3. Verificar servicio: `sudo systemctl status cubiculo-backend`
4. Reiniciar si es necesario: `sudo systemctl restart cubiculo-backend`

### CORS Error

**Síntoma:** Error 403 en la app

**Solución:**
1. Verificar que la IP del cliente esté en `ALLOWED_ORIGINS` del backend
2. Formato: `ALLOWED_ORIGINS=["http://IP:PUERTO"]`
3. Reiniciar el backend después de cambiar `.env`

---

## 7. Modo Desarrollo (Easter Egg)

### Cómo Activarlo

1. Abrir la app en la pantalla de login
2. Tap 5 veces en el logo de CubiculoApp (debe ser rápido, dentro de 3 segundos)
3. Aparecerá un toast: "Modo desarrollo activado"
4. Ahora puedes acceder a Opciones de Desarrollo desde Settings

### Qué Habilita

- Pantalla de Development Options
- Selector de servidor (Producción/Local/Custom)
- Input de IP con autoacompletado
- Configuración de timeout (5s-60s)
- Test Connection
- Diagnóstico completo de servidores

### Cómo Desactivarlo

En Development Options, desactiva el toggle "Modo Desarrollo". Esto ocultará la pantalla de opciones.

---

## 8. Flavors y Application IDs

Cada flavor tiene un `applicationId` diferente, lo que permite instalarlos simultáneamente:

| Flavor | Application ID | Se ve como |
|--------|---------------|------------|
| `prod` | `com.cubiculoapp` | CubiculoApp |
| `dev` | `com.cubiculoapp.dev` | CubiculoApp (dev) |
| `local` | `com.cubiculoapp.local` | CubiculoApp (local) |

Puedes tener los 3 instalados al mismo tiempo en tu dispositivo.

---

## 9. Configuración de Timeout

El timeout se puede configurar de varias formas:

1. **En Development Options:** Slider de 5s a 60s
2. **En build.gradle:** `buildConfigField "int", "DEFAULT_TIMEOUT", "15000"`
3. **En gradle.properties:** `DEFAULT_TIMEOUT=15000`

**Timeouts por defecto:**

| Flavor | Timeout | Razón |
|--------|---------|-------|
| `prod` | 10s | Producción, servidores rápidos |
| `dev` | 15s | Desarrollo, posiblemente lento |
| `local` | 20s | Red local, puede tener latencia |

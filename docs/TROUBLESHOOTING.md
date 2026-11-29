# Troubleshooting

Errores comunes y soluciones en CubiculoApp.

---

## Frontend — React Native

### Metro Bundler

| Error | Causa | Solución |
|-------|-------|---------|
| `Metro bundler has stopped` | Puerto ocupado | `lsof -i :8081` y matar el proceso, o `bun run start --reset-cache` |
| `ECONNREFUSED 127.0.0.1:8081` | Metro no está corriendo | Ejecutar `bun run start` en otra terminal |
| `Unable to resolve module` | Dependencia faltante | `bun install` y reiniciar Metro |
| `Error: EMFILE: too many open files` | Límite de archivos | `echo fs.inotify.max_user_watches=524288 \| sudo tee -a /etc/sysctl.conf && sudo sysctl -p` |

### Build Android

| Error | Causa | Solución |
|-------|-------|---------|
| `SDK not found` | Falta ANDROID_HOME | Configurar variable de entorno: `export ANDROID_HOME=$HOME/Android/Sdk` |
| `Could not resolve com.facebook.react:react-android` | Dependencias desactualizadas | `cd android && ./gradlew clean && cd .. && bun install` |
| `Execution failed for task :app:mergeDebugResources` | Resources corruptos | `cd android && ./gradlew clean && cd .. && bun run android` |
| `Duplicate class` | Conflicto de versiones | `cd android && ./gradlew clean && bun install` |
| `Keystore file not found` | Falta release.keystore | Generar keystore (ver BUILD.md) |
| `SigningConfig "release" is missing` | build.gradle mal configurado | Verificar signingConfig en build.gradle |

### iOS

| Error | Causa | Solución |
|-------|-------|---------|
| `No devices found` | No hay simulador | Abrir Xcode → Window → Devices → crear simulador |
| `CocoaPods not installed` | Falta CocoaPods | `sudo gem install cocoapods` |
| `Pod install failed` | Cache corrupta | `cd ios && pod deintegrate && pod install` |

### Errores de Runtime

| Error | Causa | Solución |
|-------|-------|---------|
| `Network Error` | Backend no accesible | Verificar que el backend esté corriendo y la URL en .env sea correcta |
| `Request failed with status code 401` | Token expirado | Cerrar sesión y volver a loguear |
| `Cannot read property 'X' of undefined` | Estado no inicializado | Verificar que el store esté inicializado antes del render |
| `Invariant Violation: NativeModules` | Módulo nativo no linkado | `cd android && ./gradlew clean && cd .. && bun install && bun run android` |

---

## Backend — FastAPI

### Base de datos

| Error | Causa | Solución |
|-------|-------|---------|
| `Connection refused` | PostgreSQL no accesible | Verificar DATABASE_URL y que Neon esté activo |
| `password authentication failed` | Credenciales incorrectas | Verificar user/password en DATABASE_URL |
| `relation "users" does not exist` | Migraciones no ejecutadas | `alembic upgrade head` |
| `column "X" does not exist` | Migración faltante | Crear nueva migración: `alembic revision --autogenerate -m "add column X"` |
| `duplicate key value violates unique constraint` | Email o student_id duplicado | Verificar unicidad antes de insertar |

### Autenticación

| Error | Causa | Solución |
|-------|-------|---------|
| `401 Not authenticated` | Token no enviado | Incluir header `Authorization: Bearer <token>` |
| `401 Invalid token` | Token corrupto o expirado | Refrescar token o re-loguear |
| `403 Not enough permissions` | Rol insuficiente | Verificar que el usuario tenga el rol correcto |
| `403 No cubiculo assigned` | Header X-Cubiculo-Id faltante | Incluir header con UUID válido |

### Upload

| Error | Causa | Solución |
|-------|-------|---------|
| `413 Request Entity Too Large` | Archivo mayor a 50 MB | Comprimir el archivo |
| `400 File type not allowed` | Tipo MIME no soportado | Solo image/*, video/*, application/pdf |
| `Cloudinary not configured` | Falta CLOUDINARY_URL | Configurar en .env |

### Email

| Error | Causa | Solución |
|-------|-------|---------|
| `Resend API error` | API key inválida | Verificar RESEND_API_KEY en .env |
| `Email not sent` | Sin configurar Resend | En DEBUG, el email se imprime en consola |

---

## Docker

| Error | Causa | Solución |
|-------|-------|---------|
| `Cannot connect to the Docker daemon` | Docker no está corriendo | `sudo systemctl start docker` |
| `Port already in use` | Puerto 8000 ocupado | Cambiar el puerto en `docker run -p 8001:8000` |
| `No space left on device` | Disco lleno | `docker system prune -a` para limpiar imágenes |

---

## VPS / Producción

| Error | Causa | Solución |
|-------|-------|---------|
| `502 Bad Gateway` | Backend no está corriendo | `sudo systemctl restart cubiculo-backend` |
| `504 Gateway Timeout` | Backend muy lento o colgado | `sudo systemctl restart cubiculo-backend` |
| `Connection refused` (DB) | Neon en维护 | Verificar estado de Neon, reconnect |
| `Permission denied` (SSH) | Credenciales incorrectas | Verificar password o key SSH |

---

## Logs útiles

```bash
# Frontend
bun run start --reset-cache  # Metro limpio
adb logcat                   # Logs Android
adb logcat | grep ReactNative  # Solo logs de RN

# Backend
sudo journalctl -u cubiculo-backend -f           # Logs en tiempo real
sudo journalctl -u cubiculo-backend --since "1 hour ago"  # Última hora
curl http://localhost:8085/health                  # Verificar salud

# Docker
docker logs cubiculo-backend -f                   # Logs del contenedor
docker exec -it cubiculo-backend bash             # Shell dentro del contenedor

# Git
git log --oneline -20    # Últimos 20 commits
git status               # Estado del working tree
git diff                 # Cambios sin stagear
```

---

## Obtener ayuda

1. Revisar esta guía
2. Buscar en los Issues de GitHub
3. Revisar la documentación en `docs/`
4. Crear un Issue con la información del error

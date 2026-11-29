# Guía de Build — Generación de APKs

Guía completa para generar APKs firmados y bundles AAB para Google Play Store.

---

## Prerequisitos

- Java JDK 17 instalado
- Android SDK (via Android Studio o cmdline-tools)
- Variables de entorno configuradas (`ANDROID_HOME`)
- Dependencias instaladas (`bun install`)

---

## Configuración de Build

### Archivos clave

| Archivo | Propósito |
|---------|-----------|
| `android/app/build.gradle` | Configuración de build de la app (versiones, signing, proguard) |
| `android/build.gradle` | Configuración global (SDK versions, Kotlin, Gradle) |
| `android/gradle.properties` | Propiedades de Gradle (memoria, arquitecturas, Hermes) |
| `android/app/proguard-rules.pro` | Reglas de ProGuard/R8 para minificación |

### Configuración actual

```groovy
// android/app/build.gradle
namespace "com.cubiculoapp"
applicationId "com.cubiculoapp"
minSdkVersion 23        // Android 6.0+
targetSdkVersion 34     // Android 14
compileSdkVersion 34
versionCode 1
versionName "1.0"
```

### Arquitecturas soportadas

| ABI | Dispositivos | Tamaño APK |
|-----|-------------|------------|
| `armeabi-v7a` | Dispositivos 32-bit (mayoría antiguos) | ~15-20 MB |
| `arm64-v8a` | Dispositivos 64-bit (la mayoría actual) | ~15-20 MB |
| `x86` | Emuladores 32-bit | ~20-25 MB |
| `x86_64` | Emuladores 64-bit | ~20-25 MB |

> Por defecto se generan APKs separados por ABI (`enableSeparateBuildPerCPUArchitecture = true`). Esto reduce el tamaño de cada APK.

---

## 1. Keystore de Firma

### Generar keystore de producción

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

> **IMPORTANTE:** El keystore de producción es irreversible. Si lo pierdes, no podrás actualizar tu app en Play Store. Guárdalo en un lugar seguro (contraseña manager, backup encriptado).

### Configurar signing en build.gradle

Editar `android/app/build.gradle`:

```groovy
android {
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
        release {
            storeFile file('release.keystore')
            storePassword 'TU_PASSWORD'
            keyAlias 'cubiculoapp'
            keyPassword 'TU_PASSWORD'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig signingConfigs.release  // Cambiar de debug a release
            debuggable false
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro"
        }
    }
}
```

### Alternativa: usar variables de entorno (recomendado para CI/CD)

```groovy
android {
    signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_PATH") ?: 'release.keystore')
            storePassword System.getenv("KEYSTORE_PASSWORD") ?: ''
            keyAlias System.getenv("KEY_ALIAS") ?: 'cubiculoapp'
            keyPassword System.getenv("KEY_PASSWORD") ?: ''
        }
    }
}
```

---

## 2. Generar APK de Release

### Build completo (todas las arquitecturas)

```bash
bun run apk
# Equivale a: cd android && ./gradlew assembleRelease
```

### Build por arquitectura específica

```bash
cd android

# Solo arm64-v8a (la mayoría de dispositivos actuales)
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a

# Solo armeabi-v7a (dispositivos antiguos)
./gradlew assembleRelease -PreactNativeArchitectures=armeabi-v7a

# Ambas (recomendado para distribución)
./gradlew assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a
```

### Ubicación de APKs generados

```
android/app/build/outputs/apk/
├── arm64-v8a/
│   └── release/
│       └── app-arm64-v8a-release.apk
├── armeabi-v7a/
│   └── release/
│       └── app-armeabi-v7a-release.apk
└── x86_64/
    └── release/
        └── app-x86_64-release.apk
```

---

## 3. Generar AAB para Google Play Store

Google Play Store requiere formato AAB (Android App Bundle), no APK.

```bash
bun run apk:bundle
# Equivale a: cd android && ./gradlew bundleRelease
```

### Ubicación del AAB generado

```
android/app/build/outputs/bundle/release/
└── app-release.aab
```

### Subir a Play Store

1. Abrir https://play.google.com/console
2. Seleccionar la app → Producción → Crear nueva versión
3. Subir `app-release.aab`
4. Completar metadata (descripción, screenshots, categoría)
5. Revisar y publicar

---

## 4. Limpiar Builds

```bash
bun run apk:clean
# Equivale a: cd android && ./gradlew clean
```

Esto elimina todos los archivos compilados. Ejecutar antes de builds importantes.

---

## 5. Build de Desarrollo

```bash
bun run android
# Equivale a: react-native run-android
```

Este comando:
1. Compila el bundle JS con Metro
2. Instala el APK de debug en el dispositivo/emulador
3. Abre la app

> El APK de debug usa el keystore de debug y no está optimizado. Solo sirve para desarrollo.

---

## 6. Variables de Build

### Cambiar versión de la app

Editar `android/app/build.gradle`:

```groovy
defaultConfig {
    versionCode 2      // Incrementar para cada release
    versionName "1.1"  // Semantic versioning
}
```

| Campo | Uso |
|-------|-----|
| `versionCode` | Número entero que incrementa. Play Store lo usa para determinar si es una actualización |
| `versionName` | String visible para el usuario (ej: "1.0.0") |

### Configurar ProGuard

El ProGuard minifica el código Java/Kotlin y reduce el tamaño del APK.

Reglas actuales en `android/app/proguard-rules.pro`:
- React Native
- OkHttp
- Retrofit
- Glide

> Si agregas nuevas librerías nativas, verificar si necesitan reglas ProGuard adicionales.

---

## 7. CI/CD para Builds

### GitHub Actions — Build automático

```yaml
# .github/workflows/build-android.yml
name: Build Android Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Java
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install Bun
        uses: oven-sh/setup-bun@v1

      - name: Install dependencies
        run: bun install

      - name: Decode keystore
        run: echo "${{ secrets.ANDROID_KEYSTORE_BASE64 }}" | base64 -d > android/app/release.keystore

      - name: Build AAB
        env:
          KEYSTORE_PASSWORD: ${{ secrets.KEYSTORE_PASSWORD }}
          KEY_ALIAS: ${{ secrets.KEY_ALIAS }}
          KEY_PASSWORD: ${{ secrets.KEY_PASSWORD }}
        run: |
          cd android
          ./gradlew bundleRelease

      - name: Upload AAB
        uses: actions/upload-artifact@v4
        with:
          name: app-release.aab
          path: android/app/build/outputs/bundle/release/app-release.aab
```

### Secrets necesarios en GitHub

| Secret | Descripción |
|--------|-------------|
| `ANDROID_KEYSTORE_BASE64` | Keystore en base64: `base64 -w 0 release.keystore` |
| `KEYSTORE_PASSWORD` | Password del keystore |
| `KEY_ALIAS` | Alias de la clave (ej: `cubiculoapp`) |
| `KEY_PASSWORD` | Password de la clave |

---

## 8. Tamaños de Build

| Build | Arquitectura | Tamaño aprox. |
|-------|-------------|---------------|
| Debug | Universal | ~40-60 MB |
| Release APK | arm64-v8a | ~15-20 MB |
| Release APK | armeabi-v7a | ~15-20 MB |
| Release AAB | Universal | ~25-35 MB |

> Los tamaños varían según las dependencias y optimizaciones de ProGuard.

---

## 9. Product Flavors

CubiculoApp soporta múltiples "flavors" para diferentes entornos. Cada flavor tiene un `applicationId` diferente, lo que permite instalarlos simultáneamente en el mismo dispositivo.

### Flavors disponibles

| Flavor | Application ID | DEV_MODE | Timeout | Uso |
|--------|---------------|----------|---------|-----|
| `prod` | `com.cubiculoapp` | false | 10s | Producción final |
| `dev` | `com.cubiculoapp.dev` | true | 15s | Desarrollo con UI de opciones |
| `local` | `com.cubiculoapp.local` | true | 20s | Backend en red local |

### Comandos por flavor

```bash
# Producción (sin opciones de desarrollo)
bun run apk:prod

# Desarrollo (con tap×5 y Development Options)
bun run apk:dev

# Local (forzado a IP local)
bun run apk:local

# Instalar debug de desarrollo
bun run apk:dev:install

# Instalar debug local
bun run apk:local:install
```

### Configuración de BuildConfig

Cada flavor define campos en `BuildConfig` que la app lee al iniciar:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `FORCED_SERVER_URL` | String | URL forzada del servidor (vacío = usar selector) |
| `DEV_MODE_ENABLED` | boolean | Habilitar modo desarrollo en la app |
| `DEFAULT_TIMEOUT` | int | Timeout por defecto en milisegundos |

### Forzar URL específica

Para APKs que apunten a un servidor específico sin usar la UI:

1. Editar `android/gradle.properties`:
```properties
FORCED_SERVER_URL=http://192.168.1.100:8000
```

2. O editar `android/app/build.gradle` en el flavor deseado:
```groovy
local {
    buildConfigField "String", "FORCED_SERVER_URL", '"http://192.168.1.50:8000"'
}
```

3. Rebuild:
```bash
bun run apk:local
```

### Deshabilitar Development Options

Para builds de producción donde no se deben mostrar opciones de desarrollo:

```groovy
prod {
    buildConfigField "boolean", "DEV_MODE_ENABLED", "false"
}
```

Esto oculta la pantalla de Development Options aunque se active el Easter egg (tap×5).

---

## 10. Troubleshooting de Build

| Error | Causa | Solución |
|-------|-------|---------|
| `SDK not found` | Falta `ANDROID_HOME` | Configurar variable de entorno |
| `Could not resolve com.facebook.react:react-android` | Dependencias no instaladas | `bun install` |
| `Execution failed for task :app:bundleReleaseJsAndAssets` | Metro no encontró archivos | `cd android && ./gradlew clean` |
| `keystore not found` | Falta `release.keystore` | Generar keystore (ver sección 1) |
| `SigningConfig "release" is missing` | build.gradle no referencia el keystore | Verificar `signingConfig signingConfigs.release` |
| `Duplicate class` | Conflicto de dependencias | `./gradlew clean && bun install` |
| Build lento | Gradle daemon consumiendo memoria | `./gradlew --stop` y reiniciar |

---

## Siguiente paso

- [Guía de Deployment](./DEPLOYMENT.md) — Deploy del backend a producción
- [Guía de Desarrollo](./DEVELOPMENT.md) — Testing y debugging

# Documentación de la API

Referencia completa de los endpoints REST de CubiculoApp Backend.

**Base URL:** `http://localhost:8000` (desarrollo) | `http://146.190.119.145:8085` (producción)

**Swagger UI:** `http://localhost:8000/docs` (solo con `DEBUG=true`)

---

## Autenticación

### Headers requeridos

| Header | Requerido | Descripción |
|--------|-----------|-------------|
| `Authorization` | Sí (endpoints protegidos) | `Bearer <access_token>` |
| `X-Cubiculo-Id` | Sí (endpoints marcados) | UUID del cubículo activo |

### Obtener tokens

1. Registrar: `POST /auth/register` → recibe código por email
2. Verificar: `POST /auth/verify-email-full` → devuelve `access_token` y `refresh_token`
3. Login: `POST /auth/login` → devuelve `access_token` y `refresh_token`
4. Refrescar: `POST /auth/refresh` → devuelve nuevo `access_token`

### Tokens

| Token | Duración | Uso |
|-------|----------|-----|
| `access_token` | 30 minutos | Acceder a endpoints protegidos |
| `refresh_token` | 7 días | Obtener nuevo access_token sin re-login |

---

## Auth — `/auth`

### POST `/auth/register`

Registrar nuevo usuario. Envía código de verificación por email.

**Rate limit:** 5/min

**Request:**
```json
{
  "name": "Juan Pérez",
  "email": "juan@alm.buap.mx",
  "password": "MiPass123",
  "student_id": "202329205",
  "period": "2026-1",
  "role": "student"
}
```

**Response (202):**
```json
{
  "message": "Codigo enviado a juan@alm.buap.mx. Valido por 15 minutos."
}
```

**Validaciones:**
- Email debe terminar en `@alm.buap.mx` o `@alumno.buap.mx`
- Password: mínimo 8 caracteres, 1 número, 1 mayúscula
- `student_id`: exactamente 9 dígitos

---

### POST `/auth/verify-email-full`

Verificar código y crear cuenta.

**Rate limit:** 10/min

**Request:**
```json
{
  "name": "Juan Pérez",
  "email": "juan@alm.buap.mx",
  "password": "MiPass123",
  "student_id": "202329205",
  "period": "2026-1",
  "role": "student",
  "code": "123456"
}
```

**Response (201):**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}
```

---

### POST `/auth/login`

Iniciar sesión con email o matrícula.

**Rate limit:** 10/min

**Request:**
```json
{
  "email": "juan@alm.buap.mx",
  "password": "MiPass123"
}
```

> El campo `email` también acepta la matrícula: `"202329205"`

**Response (200):**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}
```

---

### POST `/auth/refresh`

Obtener nuevo access_token.

**Request:**
```json
{
  "refresh_token": "eyJ..."
}
```

**Response (200):**
```json
{
  "access_token": "eyJ..."
}
```

---

### POST `/auth/logout`

Cerrar sesión (revoca el refresh_token).

**Request:**
```json
{
  "refresh_token": "eyJ..."
}
```

**Response:** `204 No Content`

---

### POST `/auth/forgot-password`

Enviar código de recuperación de contraseña.

**Request:**
```json
{
  "email": "juan@alm.buap.mx"
}
```

**Response (200):**
```json
{
  "message": "Si el correo existe en nuestro sistema, se ha enviado un código de recuperación."
}
```

---

### POST `/auth/reset-password`

Restablecer contraseña con código.

**Request:**
```json
{
  "email": "juan@alm.buap.mx",
  "pin": "123456",
  "new_password": "NuevaPass123"
}
```

**Response (200):**
```json
{
  "message": "Contraseña actualizada correctamente"
}
```

---

## Users — `/users`

### GET `/users/me`

Obtener perfil del usuario autenticado.

**Auth:** Cualquier usuario autenticado

**Response (200):**
```json
{
  "id": "uuid",
  "name": "Juan Pérez",
  "email": "juan@alm.buap.mx",
  "role": "student",
  "student_id": "202329205",
  "period": "2026-1",
  "is_active": true,
  "is_super_admin": false,
  "managed_cubiculo_id": null,
  "created_at": "2026-04-27T10:00:00Z"
}
```

---

### GET `/users/lookup?student_id=202329205`

Buscar usuario por matrícula.

**Auth:** Admin

**Response (200):** `UserOut`

---

### GET `/users?role=student&skip=0&limit=20`

Listar usuarios con filtros.

**Auth:** Admin

**Response (200):**
```json
{
  "items": [UserOut, ...],
  "total": 150
}
```

---

### POST `/users`

Crear usuario (desde admin).

**Auth:** Admin (solo super_admin puede crear admin)

**Request:**
```json
{
  "name": "María García",
  "email": "maria@alm.buap.mx",
  "password": "Pass1234",
  "role": "student",
  "student_id": "202310001",
  "period": "2026-1"
}
```

**Response (201):** `UserOut`

---

### PATCH `/users/{user_id}`

Actualizar usuario.

**Auth:** Admin

**Request:**
```json
{
  "name": "Juan Pérez García",
  "is_active": false
}
```

**Response (200):** `UserOut`

---

### PATCH `/users/{user_id}/cubiculo`

Asignar/desasignar cubículo a un usuario.

**Auth:** Super Admin

**Request:**
```json
{
  "cubiculo_id": "uuid-del-cubiculo"
}
```

> Para desasignar: `{"cubiculo_id": null}`

**Response (200):** `UserOut`

---

### PATCH `/users/{user_id}/super-admin`

Toggle super_admin (solo puede ser toggled por otro super_admin).

**Auth:** Super Admin

**Response (200):** `UserOut`

---

### DELETE `/users/{user_id}`

Eliminar usuario (soft delete).

**Auth:** Admin

**Response:** `204 No Content`

---

## Cubículos — `/cubiculos`

### GET `/cubiculos`

Listar cubiculos activos.

**Auth:** Cualquier usuario autenticado

**Response (200):**
```json
[
  {
    "id": "uuid",
    "name": "Cubículo Principal",
    "slug": "principal",
    "description": "Ubicado en la biblioteca",
    "location": "Piso 2, Salon 201",
    "is_active": true,
    "games_enabled": true,
    "printing_enabled": true,
    "products_enabled": true,
    "created_at": "2026-04-27T10:00:00Z"
  }
]
```

---

### GET `/cubiculos/all`

Listar todos los cubiculos (incluyendo inactivos).

**Auth:** Super Admin

---

### POST `/cubiculos`

Crear cubículo.

**Auth:** Super Admin

**Request:**
```json
{
  "name": "Cubículo Norte",
  "slug": "norte",
  "description": "Cubículo de la Facultad de Ingeniería",
  "location": "Edificio Norte, Sala 101",
  "games_enabled": true,
  "printing_enabled": true,
  "products_enabled": false
}
```

**Response (201):** `CubiculoOut`

---

### PATCH `/cubiculos/{cubiculo_id}`

Actualizar cubículo.

**Auth:** Super Admin

---

### GET/POST/DELETE `/cubiculos/{cubiculo_id}/admins/...`

Gestionar admins asignados a un cubículo.

**Auth:** Super Admin

---

## Games — `/games`

> Todos los endpoints marcados con **[X-Cubiculo-Id]** requieren el header `X-Cubiculo-Id: <uuid>`

### GET `/games` **[X-Cubiculo-Id]**

Listar juegos del cubículo.

**Auth:** Cualquier usuario autenticado

**Response (200):**
```json
[
  {
    "id": "uuid",
    "name": "Monopoly",
    "description": "Juego de mesa clásico",
    "instructions": "Reglas del juego...",
    "instructions_url": "https://...",
    "image_url": "https://res.cloudinary.com/...",
    "quantity_total": 3,
    "quantity_avail": 2,
    "is_active": true,
    "created_at": "2026-04-27T10:00:00Z"
  }
]
```

---

### GET `/games/{game_id}`

Detalle de un juego específico.

**Auth:** Cualquier usuario autenticado

---

### POST `/games` **[X-Cubiculo-Id]**

Crear juego.

**Auth:** Admin

**Request:**
```json
{
  "name": "Catan",
  "description": "Juego de estrategia",
  "instructions": "Coloniza la isla...",
  "instructions_url": "https://...",
  "image_url": "https://res.cloudinary.com/...",
  "quantity_total": 2
}
```

**Response (201):** `GameOut`

---

### PATCH `/games/{game_id}`

Actualizar juego.

**Auth:** Admin

---

### DELETE `/games/{game_id}`

Eliminar juego (soft delete).

**Auth:** Admin

---

### GET `/games/loans` **[X-Cubiculo-Id]**

Historial de préstamos del cubículo.

**Auth:** Admin

**Response (200):**
```json
[
  {
    "id": "uuid",
    "game_id": "uuid",
    "game_name": "Monopoly",
    "student_id": "uuid",
    "student_name": "Juan Pérez",
    "admin_id": "uuid",
    "admin_name": "Admin Principal",
    "status": "active",
    "borrowed_at": "2026-04-27T10:00:00Z",
    "due_at": "2026-04-29T10:00:00Z",
    "returned_at": null,
    "notes": "",
    "pieces_complete": true
  }
]
```

---

### POST `/games/loans` **[X-Cubiculo-Id]**

Registrar préstamo de juego.

**Auth:** Admin

**Request:**
```json
{
  "student_id": "202329205",
  "game_id": "uuid-del-juego",
  "due_at": "2026-04-29T10:00:00Z",
  "notes": "Préstamo de 2 días",
  "pieces_complete": true
}
```

**Response (201):** `LoanOut`

---

### PATCH `/games/loans/{loan_id}/return`

Registrar devolución de juego.

**Auth:** Admin

**Request:**
```json
{
  "notes": "Devolución en buen estado",
  "pieces_complete": true
}
```

**Response (200):** `LoanOut`

---

### POST `/games/loans/request`

Solicitar préstamo (desde estudiante).

**Auth:** Cualquier usuario autenticado

**Request:**
```json
{
  "game_id": "uuid-del-juego"
}
```

**Response (202):**
```json
{
  "message": "Solicitud enviada al administrador",
  "game": "Monopoly"
}
```

---

### GET `/games/loans/export/csv` **[X-Cubiculo-Id]**

Exportar historial de préstamos a CSV.

**Auth:** Admin

**Response:** Archivo CSV como `StreamingResponse`

---

## Products — `/products`

### GET `/products` **[X-Cubiculo-Id]**

Listar productos del cubículo.

**Auth:** Cualquier usuario autenticado

**Response (200):**
```json
[
  {
    "id": "uuid",
    "name": "Coca-Cola 600ml",
    "category": "bebida",
    "image_url": "https://res.cloudinary.com/...",
    "price": 18.00,
    "stock": 24,
    "is_active": true,
    "created_at": "2026-04-27T10:00:00Z"
  }
]
```

---

### POST `/products` **[X-Cubiculo-Id]**

Crear producto.

**Auth:** Admin

**Request:**
```json
{
  "name": "Papas Sabritas",
  "category": "snack",
  "image_url": "https://res.cloudinary.com/...",
  "price": 22.00,
  "stock": 50
}
```

**Response (201):** `ProductOut`

---

### PATCH `/products/{product_id}`

Actualizar producto.

**Auth:** Admin

---

### DELETE `/products/{product_id}` **[X-Cubiculo-Id]**

Eliminar producto.

**Auth:** Admin

---

### POST `/sales` **[X-Cubiculo-Id]**

Registrar venta.

**Auth:** Admin

**Request:**
```json
{
  "student_id": "uuid-del-estudiante",
  "items": [
    {"product_id": "uuid", "quantity": 2},
    {"product_id": "uuid-2", "quantity": 1}
  ],
  "payment_method": "cash"
}
```

> `student_id` es opcional para ventas anónimas. `payment_method`: `"cash"` o `"card"`

**Response (201):**
```json
{
  "id": "uuid",
  "admin_id": "uuid",
  "admin_name": "Admin",
  "student_id": "uuid",
  "student_name": "Juan Pérez",
  "total": 58.00,
  "payment_method": "cash",
  "card_commission": 0.00,
  "sold_at": "2026-04-27T10:00:00Z",
  "items": [
    {"id": "uuid", "product_id": "uuid", "quantity": 2, "unit_price": 22.00},
    {"id": "uuid", "product_id": "uuid-2", "quantity": 1, "unit_price": 14.00}
  ]
}
```

---

### GET `/sales?from=2026-04-01&to=2026-04-27&skip=0&limit=50` **[X-Cubiculo-Id]**

Historial de ventas con filtros de fecha.

**Auth:** Admin

---

### GET `/sales/export/csv` **[X-Cubiculo-Id]**

Exportar ventas a CSV.

**Auth:** Admin

---

### POST `/cash-register/open` **[X-Cubiculo-Id]**

Abrir caja.

**Auth:** Admin

**Response (201):** `CashRegisterOut`

---

### POST `/cash-register/close` **[X-Cubiculo-Id]**

Cerrar caja.

**Auth:** Admin

**Request:**
```json
{
  "closing_balance": 1500.00
}
```

**Response (200):** `CashRegisterOut`

---

### POST `/cash-register/withdraw` **[X-Cubiculo-Id]**

Retirar dinero de la caja.

**Auth:** Admin

**Request:**
```json
{
  "amount": 200.00
}
```

**Response (200):** `CashRegisterOut`

---

### GET `/cash-register` **[X-Cubiculo-Id]**

Estado actual de la caja.

**Auth:** Admin

---

### GET `/cash-register/history` **[X-Cubiculo-Id]**

Historial de cajas.

**Auth:** Admin

---

## Printing — `/print`

### GET `/print/balance` **[X-Cubiculo-Id]**

Saldo de impresiones del estudiante autenticado.

**Auth:** Cualquier usuario autenticado

**Response (200):**
```json
{
  "id": "uuid",
  "student_id": "uuid",
  "period": "2026-1",
  "free_remaining": 7,
  "free_total": 10
}
```

---

### GET `/print/balance/{student_id}` **[X-Cubiculo-Id]**

Saldo de impresiones de un estudiante específico.

**Auth:** Admin

---

### POST `/print` **[X-Cubiculo-Id]**

Registrar impresión.

**Auth:** Admin

**Request:**
```json
{
  "student_id": "202329205",
  "pages": 5,
  "kind": "bw"
}
```

> `kind`: `"bw"` ($0.50/hoja), `"color_text"` ($1.00/hoja), `"color_images_half"` ($2.50/hoja)

**Response (201):**
```json
{
  "id": "uuid",
  "student_id": "uuid",
  "admin_id": "uuid",
  "admin_name": "Admin",
  "student_name": "Juan Pérez",
  "pages": 5,
  "type": "free",
  "cost": 0.00,
  "printed_at": "2026-04-27T10:00:00Z",
  "period": "2026-1"
}
```

---

### GET `/print/history`

Historial de impresiones del usuario autenticado.

**Auth:** Cualquier usuario autenticado

---

### GET `/print/history/all?skip=0&limit=50` **[X-Cubiculo-Id]**

Historial global de impresiones.

**Auth:** Admin

---

### GET `/print/user/{student_id}`

Impresiones de un estudiante específico.

**Auth:** Admin

---

## Attendance — `/attendance`

### GET `/attendance/status` **[X-Cubiculo-Id]**

Estado de asistencia del admin autenticado.

**Auth:** Admin

**Response (200):**
```json
{
  "status": "in",
  "last_record": {
    "id": "uuid",
    "admin_id": "uuid",
    "cubiculo_id": "uuid",
    "type": "entry",
    "method": "button",
    "recorded_at": "2026-04-27T08:00:00Z",
    "admin_name": "Admin"
  }
}
```

---

### POST `/attendance/clock` **[X-Cubiculo-Id]**

Registrar entrada o salida (toggle).

**Auth:** Admin

**Request:**
```json
{
  "method": "button"
}
```

> `method`: `"button"`, `"qr"`, o `"nfc"`

**Response (200):** `AttendanceStatusOut`

---

### GET `/attendance/history?admin_id=uuid&for_date=2026-04-27` **[X-Cubiculo-Id]**

Historial de asistencia.

**Auth:** Admin

---

## Search — `/search`

### GET `/search/global?q=juan&limit=5` **[X-Cubiculo-Id]**

Búsqueda global entre usuarios, juegos y productos.

**Auth:** Admin

**Query params:**
- `q`: término de búsqueda (mínimo 2 caracteres, requerido)
- `limit`: máximo de resultados por categoría (1-15, default: 5)

**Response (200):**
```json
{
  "users": [
    {"id": "uuid", "name": "Juan Pérez", "email": "juan@alm.buap.mx", "student_id": "202329205"}
  ],
  "games": [
    {"id": "uuid", "name": "Monopoly", "quantity_total": 3, "quantity_avail": 2}
  ],
  "products": [
    {"id": "uuid", "name": "Coca-Cola", "stock": 24, "price": 18.00}
  ]
}
```

---

## Upload — `/upload`

### POST `/upload`

Subir archivo a Cloudinary.

**Auth:** Admin

**Request:** `multipart/form-data`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `file` | File | Imagen, video o PDF (max 50 MB) |

**Tipos permitidos:** `image/*`, `video/*`, `application/pdf`

**Response (200):**
```json
{
  "url": "https://res.cloudinary.com/...",
  "filename": "uploads/archivo_20260427.pdf"
}
```

---

## Health — `/health`

### GET `/health`

Verificar estado del sistema.

**Auth:** Ninguna (público)

**Response (200):**
```json
{
  "status": "ok",
  "checks": {
    "db": "ok",
    "cloudinary": "ok"
  }
}
```

**Response (503) si hay problemas:**
```json
{
  "status": "degraded",
  "checks": {
    "db": "error: connection refused",
    "cloudinary": "ok"
  }
}
```

---

## Códigos de Error

| Código | Descripción |
|--------|-------------|
| `200` | OK |
| `201` | Creado exitosamente |
| `204` | Sin contenido (删除成功) |
| `400` | Solicitud inválida (validación) |
| `401` | No autenticado (token faltante/inválido) |
| `403` | No autorizado (rol insuficiente) |
| `404` | Recurso no encontrado |
| `409` | Conflicto (email duplicado, etc.) |
| `422` | Error de validación (Pydantic) |
| `429` | Rate limit excedido |
| `500` | Error interno del servidor |

---

## Siguiente paso

- [Guía de Desarrollo](./DEVELOPMENT.md) — Testing y debugging
- [Guía de Build](./BUILD.md) — Generar APKs

# Migraciones de Base de Datos

Guía para gestionar migraciones con Alembic.

---

## Configuración

- **Archivo de config:** `backend/alembic.ini`
- **Directorio de migraciones:** `backend/migrations/`
- **Base de datos:** PostgreSQL (Neon)

---

## Comandos Comunes

### Verificar estado actual

```bash
cd backend
alembic current
```

### Crear nueva migración

```bash
alembic revision --autogenerate -m "descripcion del cambio"
```

Esto compara los modelos actuales con la base de datos y genera un archivo de migración con los cambios detectados.

### Aplicar migraciones

```bash
# Aplicar todas las migraciones pendientes
alembic upgrade head

# Aplicar la siguiente migración
alembic upgrade +1

# Aplicar hasta una versión específica
alembic upgrade abc123
```

### Revertir migraciones

```bash
# Revertir la última migración
alembic downgrade -1

# Revertir a una versión específica
alembic downgrade abc123

# Revertir todo (cuidado)
alembic downgrade base
```

### Ver historial

```bash
alembic history
```

---

## Flujo de Trabajo

### 1. Modificar un modelo

```python
# backend/app/models/user.py
class User(Base):
    # Agregar nueva columna
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
```

### 2. Generar migración

```bash
cd backend
alembic revision --autogenerate -m "add phone to users"
```

Esto crea un archivo en `migrations/versions/` como:

```python
"""add phone to users

Revision ID: abc123
Revises: def456
Create Date: 2026-04-27 10:00:00.000000
"""

from alembic import op
import sqlalchemy as sa

def upgrade() -> None:
    op.add_column('users', sa.Column('phone', sa.String(20), nullable=True))

def downgrade() -> None:
    op.drop_column('users', 'phone')
```

### 3. Revisar y editar (si es necesario)

Alembic genera migraciones automáticas, pero a veces necesitas ajustar:
- Cambios en enums
- Migraciones de datos (no solo schema)
- Índices personalizados

### 4. Aplicar

```bash
alembic upgrade head
```

### 5. Verificar

```bash
alembic current
```

---

## Migraciones Manuales

Para cambios que Alembic no puede detectar automáticamente:

```python
"""migracion manual

Revision ID: xyz789
"""

from alembic import op
import sqlalchemy as sa

def upgrade() -> None:
    # Ejecutar SQL raw
    op.execute("""
        CREATE TYPE print_kind AS ENUM ('bw', 'color_text', 'color_images_half')
    """)
    op.add_column('print_history', sa.Column('kind', sa.Enum('bw', 'color_text', 'color_images_half'), nullable=False, server_default='bw'))

def downgrade() -> None:
    op.drop_column('print_history', 'kind')
    op.execute("DROP TYPE print_kind")
```

---

## Problemas Comunes

| Problema | Solución |
|----------|---------|
| `Can't locate revision identified by 'abc123'` | La migración fue borrada. Verificar migrations/versions/ y `alembic stamp head` |
| `Multiple head revisions` | Hay migraciones sin merge. Ejecutar `alembic merge heads` |
| `Column already exists` | La migración ya fue ejecutada. `alembic stamp head` para marcar como aplicada |
| `Relation does not exist` | Faltan migraciones. `alembic upgrade head` |

---

## Deploy y Migraciones

En producción, las migraciones se ejecutan automáticamente:

- **CI/CD (GitHub Actions):** `alembic upgrade head` se ejecuta después del deploy
- **Fly.io:** `release_command = "alembic upgrade head"` en fly.toml
- **Docker:** El CMD ejecuta `alembic upgrade head` antes de iniciar uvicorn

---

## Best Practices

1. **Siempre revisar** la migración generada antes de commitear
2. **No borrar** migraciones que ya fueron aplicadas en producción
3. **Probar** el rollback (`downgrade`) para asegurar que funciona
4. **Migraciones atómicas** — una migración = un cambio lógico
5. **Nombre descriptivo** — `add_phone_to_users`, no `update_table`

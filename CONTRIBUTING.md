# Contribuir a CubiculoApp

Guía para contribuir al proyecto de forma organizada.

---

## Flujo General

1. Buscar o crear un Issue en GitHub
2. Fork el repositorio (si no tienes acceso directo)
3. Crear una branch descriptiva
4. Hacer cambios con commits claros
5. Push y crear Pull Request
6. Code review y merge

---

## Branches

### Naming convention

| Tipo | Formato | Ejemplo |
|------|---------|---------|
| Feature | `feature/descripcion` | `feature/dark-mode` |
| Bug fix | `fix/descripcion` | `fix/logout-token` |
| Hotfix | `hotfix/descripcion` | `fix-sql-injection` |
| Docs | `docs/descripcion` | `docs/api-reference` |
| Refactor | `refactor/descripcion` | `refactor/auth-service` |

### Branch principal

`main` — siempre debe estar estable y deployable.

---

## Commits

### Formato

```
tipo(ámbito): descripción corta

[opcional: cuerpo con más detalle]

[opcional: footer con issues cerrados]
```

### Tipos

| Tipo | Uso |
|------|-----|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de bug |
| `docs` | Documentación |
| `style` | Formato (no afecta lógica) |
| `refactor` | Refactorización (no agrega feature ni fix) |
| `test` | Tests |
| `chore` | Tareas de mantenimiento |
| `perf` | Mejora de rendimiento |

### Ejemplos

```
feat(games): agregar exportación de préstamos a CSV
fix(auth): revocar refresh tokens en logout
docs: agregar guía de deployment
refactor(products): extraer lógica de caja a service
test(auth): agregar tests para registro de usuario
```

---

## Pull Requests

### Antes de crear un PR

- [ ] El código compila sin errores (`bun run type-check` / `pytest`)
- [ ] No hay warnings de lint (`bun run lint`)
- [ ] Tests pasan (`pytest`)
- [ ] La feature funciona manualmente
- [ ] No hay merge conflicts con `main`

### Formato del PR

**Título:** Descripción corta (máx 72 caracteres)

**Descripción:**
```markdown
## Cambios
- Descripción del cambio 1
- Descripción del cambio 2

## Cómo probar
1. Paso 1
2. Paso 2

## Issues cerrados
Closes #123
```

### Labels

| Label | Uso |
|-------|-----|
| `bug` | Corrección de bug |
| `feature` | Nueva funcionalidad |
| `documentation` | Cambios en docs |
| `enhancement` | Mejora existente |
| `breaking change` | Cambio que rompe compatibilidad |

---

## Code Review

### Como reviewer

- Verificar que el código siga las convenciones
- Probar la feature localmente si es compleja
- Dejar comentarios constructivos
- Aprobar solo cuando todo esté correcto

### Como autor

- Responder a todos los comentarios
- Hacer los cambios solicitados
- Pedir re-review después de cambios
- No hacer force push después de review

---

## Pre-Commit Hooks (Recomendado)

### Instalar husky + lint-staged

```bash
bun add -D husky lint-staged

# Inicializar husky
npx husky init

# Configurar pre-commit hook
echo "bun run lint-staged" > .husky/pre-commit
```

### Configurar lint-staged en package.json

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.py": ["ruff check --fix", "ruff format"]
  }
}
```

---

## Convenciones de Código

### TypeScript (Frontend)

- Usar `interface` para props de componentes
- Evitar `any` (usar tipos específicos)
- Usar optional chaining (`?.`) y nullish coalescing (`??`)
- Un import por línea
- Orden: React, librerías externas, componentes, services, types, utils

### Python (Backend)

- Seguir PEP 8
- Usar type hints en todas las funciones
- Docstrings en Google style para funciones públicas
- Imports ordenados: stdlib, third-party, local
- Máximo 88 caracteres por línea (Black/Ruff default)

---

## Issues

### Bug Report

```markdown
## Descripción
Qué pasó vs qué debería pasar

## Pasos para reproducir
1. Ir a...
2. Hacer click en...
3. Ver error...

## Comportamiento esperado
...

## Screenshots / Logs
...

## Entorno
- Device: ...
- OS: ...
- App version: ...
```

### Feature Request

```markdown
## Descripción
Qué feature me gustaría

## Caso de uso
Por qué lo necesito

## Solución propuesta
Cómo lo imagino

## Alternativas consideradas
...
```

---

## Preguntas frecuentes

**¿Puedo hacer deploy directo a producción?**
No. Todos los cambios pasan por PR y se deployan automáticamente via CI/CD.

**¿Qué hago si no sé cómo implementar algo?**
Crear un Issue describiendo el problema ydiscutir la solución antes de implementar.

**¿Puedo trabajar en una feature que ya tiene un PR abierto?**
Sí, pero coordina con el autor para evitar duplicación de esfuerzo.

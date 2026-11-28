# Pull Request — Sibila Desk

> Copiar este archivo en `.github/pull_request_template.md` dentro de cada uno de los 3 repositorios hermanos.

## Historia y Alcance
- **Historia:** `US-XX`
- **Repositorio:** `[sibila-desk-backend | sibila-desk-frontend | sibila-desk-n8n-rag]`
- **Rama origen (Source):** `[feature/us-XX-slug | fix/scope-slug | release/v1.0.0 | hotfix/v1.0.1-slug]`
- **Rama destino (Target):** `[develop | main]`
- **Desarrollador:** `[Dev 1 | Dev 2 | Dev 3]`

## Resumen de Cambios
- [Describe brevemente qué se implementó o corrigió y por qué]

## Archivos Creados o Modificados
- `[ruta/exacta/archivo.tipo.js]`
- `[otra/ruta/exacta]`

## Cómo Probarlo
1. [Paso 1 — ej. levantar compose / correr endpoint en Swagger `/api/docs` o vista `#/...`]
2. [Paso 2 — resultado esperado verificable]

## Checklist Definition of Done (DoD)
- [ ] Código 100% POO en inglés (`nombre.tipo.js` / `kebab-case` en HTML-CSS / `snake_case` en MySQL).
- [ ] 0 emojis en código, UI, mensajes de error y commits.
- [ ] Cero secretos, tokens o claves reales en el diff (`.env` ignorado).
- [ ] Validaciones de entrada y permisos JWT (`roleCode` / `areaId`) probados si aplica.
- [ ] Swagger (`/api/docs`) o `AI_USAGE.md` (sección propia) actualizados si aplica.
- [ ] Sin auto-merge: revisado y aprobado por al menos 1 compañero del equipo.

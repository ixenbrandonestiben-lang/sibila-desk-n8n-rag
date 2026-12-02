# Changelog

Todos los cambios notables de `sibila-desk-n8n-rag` se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto sigue [Semantic Versioning 2.0.0](https://semver.org/).

## [Unreleased]

## [1.0.1-rc.1] - 2026-12-01

### Added
- Evidencias en vivo de los 7 KPIs SQL (`database/dql/analytics.sql` vs Dashboard SVG) y de las 10 pruebas funcionales obligatorias en `docs/data-analysis-report.md` y `docs/functional-tests-report.md` sobre el dataset sanitizado (`150` incidentes / `25` articulos en `IN_SYNC`).
- Conexion documentada de los 3 repositorios hermanos en `sibila-net`, indice completo de diagramas/documentacion y tabla de cuentas demo por rol en `README.md`.

### Changed
- Actualizacion de trazabilidad `AI_USAGE.md` sin marcadores pendientes y alineacion SemVer pre-auditoria a `1.0.1-rc.1`.

## [1.0.0] - 2026-11-28

### Added
- Informe de Analisis de Datos en `docs/data-analysis-report.md` con las 7 consultas SQL exactas de RF06, matriz de contraste SQL vs Dashboard SVG (Prueba #5) y conclusiones respaldadas por evidencia (`US-10`).
- Guion y estructura de la Presentacion Final en `docs/final-presentation.md` bajo lineamiento visual Obsidian Oracle (0 emojis), 11 slides y demo en vivo cronometrada para Dev 1, Dev 2 y Dev 3 (`US-15`).

### Changed
- Consolidacion de trazabilidad en `AI_USAGE.md`, actualizacion final de `README.md` y sincronizacion de version SemVer `1.0.0` en todo el repositorio tras auditoria automatizada de flujos Flow 1/Flow 2 y modulos POO de `qdrant/`.

## [0.2.0] - 2026-11-28

### Added
- Diagramas SVG oficiales del sistema incorporados en `docs/diagrams/` (`modelo-fisico-mysql.svg`, `flujo-backend-poo.svg`, `flujo-frontend-poo.svg`, `flujo-n8n-qdrant-rag.svg`, `flujo-gitflow-semver.svg`, `paleta-colores-sibila-desk.svg`) (`US-15`).
- Documento de pruebas funcionales obligatorias en `docs/functional-tests-report.md` cubriendo protocolo E2E, payloads, verificacion SQL/Qdrant y criterios de aceptacion de las pruebas #1 a #10 (`US-15`).

## [0.1.0] - 2026-11-28

### Added
- `docker-compose.yml` limpio de 1 solo contenedor (`n8nio/n8n` local en `:5678`) conectado a red externa `sibila-net`, sin contenedor local de Qdrant (`US-11`).
- Modulos Node.js ESM 100% POO en `qdrant/` para Qdrant Cloud Web (`3072` dimensiones, `Cosine`, 5 indices de payload obligatorios) y auditoria de replica 1:1 contra MySQL 8 (`US-11`).
- System Prompt inalterable versionado en `prompts/system-prompt-sibila-rag.md` (grounding estricto en `<verified_context>`, anti prompt injection, salida JSON y 0 emojis) (`US-12`).
- Flujos n8n locales exportados sin credenciales en `workflows/01-knowledge-indexing-replica.json` (RF03) y `workflows/02-rag-intelligent-assist.json` (RF04/RF05), junto con `workflows/README.md` (`US-12`).
- Estructura inicial, gobernanza y plantillas oficiales (`.github/pull_request_template.md`, `AI_USAGE.md`, `.env.example`, `.gitignore`, `LICENSE`, `package.json`).

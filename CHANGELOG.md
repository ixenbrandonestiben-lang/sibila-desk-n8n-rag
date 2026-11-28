# Changelog

Todos los cambios notables de `sibila-desk-n8n-rag` se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto sigue [Semantic Versioning 2.0.0](https://semver.org/).

## [Unreleased]

### Added
- System Prompt inalterable versionado en `prompts/system-prompt-sibila-rag.md` (grounding estricto en `<verified_context>`, anti prompt injection, salida JSON y 0 emojis) (`US-12`).
- Flujos n8n locales exportados sin credenciales en `workflows/01-knowledge-indexing-replica.json` (RF03: `upsert` 3072 dims y `sync_state` 1:1 en Qdrant Cloud Web) y `workflows/02-rag-intelligent-assist.json` (RF04/RF05: busqueda filtrada `is_active & is_verified`, umbral `0.72`, corte `NO_RESULTS` antes del LLM, sintesis con `gemini-2.5-flash` y manejo de error `503`), junto con `workflows/README.md` (`US-12`).
- `docker-compose.yml` limpio de 1 solo contenedor (`n8nio/n8n` local en `:5678`) conectado a red externa `sibila-net`, sin contenedor local de Qdrant (`US-11`).
- Modulos Node.js ESM 100% POO en `qdrant/` para Qdrant Cloud Web (`3072` dimensiones, `Cosine`, 5 indices de payload obligatorios) y auditoria de replica 1:1 contra MySQL 8: `qdrant.config.js`, `qdrantCollection.manager.js`, `qdrantReplica.auditor.js`, `setup.script.js` y `verifyReplica.script.js` (`US-11`).
- Estructura inicial del repositorio `sibila-desk-n8n-rag` (`v0.1.0-alpha`).
- Plantillas oficiales de gobernanza (`.github/pull_request_template.md`, `AI_USAGE.md`, `.env.example`, `.gitignore`, `LICENSE`, `package.json`).
- Esqueleto de directorios (`qdrant/`, `workflows/`, `prompts/`, `docs/diagrams/`).

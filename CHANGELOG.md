# Changelog

Todos los cambios notables de `sibila-desk-n8n-rag` se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto sigue [Semantic Versioning 2.0.0](https://semver.org/).

## [Unreleased]

### Added
- `docker-compose.yml` limpio de 1 solo contenedor (`n8nio/n8n` local en `:5678`) conectado a red externa `sibila-net`, sin contenedor local de Qdrant (`US-11`).
- Módulos Node.js ESM 100% POO en `qdrant/` para Qdrant Cloud Web (`3072` dimensiones, `Cosine`, 5 índices de payload obligatorios) y auditoría de réplica 1:1 contra MySQL 8: `qdrant.config.js`, `qdrantCollection.manager.js`, `qdrantReplica.auditor.js`, `setup.script.js` y `verifyReplica.script.js` (`US-11`).
- Estructura inicial del repositorio `sibila-desk-n8n-rag` (`v0.1.0-alpha`).
- Plantillas oficiales de gobernanza (`.github/pull_request_template.md`, `AI_USAGE.md`, `.env.example`, `.gitignore`, `LICENSE`, `package.json`).
- Esqueleto de directorios (`qdrant/`, `workflows/`, `prompts/`, `docs/diagrams/`).

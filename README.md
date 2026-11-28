# Sibila Desk — n8n Local, Qdrant Cloud Web y RAG (`sibila-desk-n8n-rag`)

Repositorio hermano de **Sibila Desk** dedicado a la orquestación de flujos **n8n local** (Docker), administración y auditoría de la réplica vectorial 1:1 en **Qdrant Cloud Web** (`3072` dims · `Cosine`), integración con **Google Gemini** (`gemini-embedding-001` y `gemini-2.5-flash`) y documentación transversal del proyecto.

## Stack Tecnológico

- **Orquestador:** n8n Local (`n8nio/n8n` en Docker, puerto `:5678`, red compartida `sibila-net`).
- **Base Vectorial:** Qdrant Cloud Web (HTTPS, 0 contenedores Docker, colección `sibila_knowledge_articles`, `3072` dims, `Cosine`).
- **Modelos IA:** Google Gemini (`gemini-embedding-001` y `gemini-2.5-flash`) vía nodos `HTTP Request`.
- **Scripts de Setup y Auditoría:** Node.js 20+ (ESM), 100% POO (`nombre.tipo.js`) con `@qdrant/js-client-rest`.

## Estructura del Repositorio

```text
sibila-desk-n8n-rag/
├── .github/
│   └── pull_request_template.md
├── qdrant/                     # Scripts POO hacia Qdrant Cloud Web (setup y verifyReplica)
├── workflows/                  # Flujos n8n exportados en JSON (sin credenciales)
├── prompts/                    # System Prompt inalterable versionado
├── docs/
│   └── diagrams/               # Diagramas SVG e informes finales
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── CHANGELOG.md
├── LICENSE
├── package.json
└── README.md
```

## Convenciones y Flujo de Trabajo

- **Ramas GitFlow:** `main` (producción), `develop` (integración), `feature/us-XX-<slug>`, `fix/<scope>-<slug>`, `release/v1.0.0`.
- **Versionamiento:** SemVer 2.0.0 (`v0.1.0` -> `v0.2.0` -> `v1.0.0`).
- **Seguridad:** Ningún secreto, API key o archivo `.env` debe incluirse en commits ni en los archivos `workflows/*.json`.

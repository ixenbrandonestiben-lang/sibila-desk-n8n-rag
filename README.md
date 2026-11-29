# Sibila Desk — n8n Local, Qdrant Cloud Web y RAG (`sibila-desk-n8n-rag`)

> **Version SemVer:** `v1.0.0`  
> *Soporte IT fundamentado en datos reales y conocimiento verificado.* — *Verified Knowledge. Grounded IT Support.*

Repositorio hermano de **Sibila Desk** dedicado a la orquestacion de flujos **n8n local** (Docker), administracion y auditoria de la replica vectorial 1:1 en **Qdrant Cloud Web** (`3072` dims · `Cosine`), integracion con **Google Gemini** (`gemini-embedding-001` y `gemini-2.5-flash`) y documentacion transversal del proyecto.

## Stack Tecnologico

- **Orquestador:** n8n Local (`n8nio/n8n` en Docker, puerto `:5678`, red compartida `sibila-net`).
- **Base Vectorial:** Qdrant Cloud Web (HTTPS, 0 contenedores Docker, coleccion `sibila_knowledge_articles`, `3072` dims, `Cosine`).
- **Modelos IA:** Google Gemini (`gemini-embedding-001` y `gemini-2.5-flash`) via nodos `HTTP Request`.
- **Scripts de Setup y Auditoria:** Node.js 20+ (ESM), 100% POO (`nombre.tipo.js`) con `@qdrant/js-client-rest`.

## Estructura del Repositorio

```text
sibila-desk-n8n-rag/
├── .github/
│   └── pull_request_template.md
├── docker-compose.yml
├── qdrant/                     # Scripts POO hacia Qdrant Cloud Web (setup y verifyReplica)
├── workflows/                  # Flujos n8n exportados en JSON (sin credenciales) y guia
├── prompts/                    # System Prompt inalterable versionado (0 emojis)
├── docs/
│   ├── diagrams/               # Diagramas SVG oficiales del sistema
│   ├── data-analysis-report.md # Informe de Analisis de Datos (7 KPIs SQL)
│   ├── functional-tests-report.md # Evidencia de las 10 pruebas obligatorias
│   └── final-presentation.md   # Guion y estructura de presentacion final
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── CHANGELOG.md
├── LICENSE
├── package.json
└── README.md
```

## Arranque Rapido

```bash
cp .env.example .env
# Completar QDRANT_URL, QDRANT_API_KEY, GEMINI_API_KEY, SIBILA_INTERNAL_KEY y N8N_ENCRYPTION_KEY
npm install
npm run setup:qdrant
docker network create sibila-net
docker compose up -d
```

Luego abrir `http://localhost:5678`, importar los flujos de `workflows/` siguiendo `workflows/README.md` y auditar la replica 1:1 contra MySQL 8 con:

```bash
npm run verify:replica
```

## Convenciones y Flujo de Trabajo

- **Ramas GitFlow:** `main` (produccion), `develop` (integracion), `feature/us-XX-<slug>`, `fix/<scope>-<slug>`, `release/v1.0.0`.
- **Versionamiento:** SemVer 2.0.0 (`v0.1.0` -> `v0.2.0` -> `v1.0.0`).
- **Seguridad:** Ningun secreto, API key o archivo `.env` debe incluirse en commits ni en los archivos `workflows/*.json`.

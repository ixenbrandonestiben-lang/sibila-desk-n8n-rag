# Sibila Desk — n8n Local, Qdrant Cloud Web y RAG (`sibila-desk-n8n-rag`)

> **Versión SemVer:** `v1.0.1-rc.1`  
> *Soporte IT fundamentado en datos reales y conocimiento verificado.* — *Verified Knowledge. Grounded IT Support.*

Repositorio hermano de **Sibila Desk** dedicado a la orquestación de flujos **n8n** (Docker local y despliegue en producción), administración y auditoría de la réplica vectorial 1:1 en **Qdrant Cloud Web** (`3072` dims · `Cosine`), integración con **Google Gemini** (`gemini-embedding-001` y `gemini-2.5-flash`) y documentación transversal de QA, analítica SQL y diagramas oficiales del sistema.

---

## Acceso en Producción (Railway + Qdrant Cloud)

La plataforma completa se encuentra desplegada y operativa en producción (sin necesidad de levantar servidores locales):

| Servicio | URL Pública | Descripción |
|---|---|---|
| **Aplicación Web (Frontend)** | https://sibila-frontend-production-befe5b45.up.railway.app | Acceso principal para usuarios, incidentes, dashboard analítico, base de conocimiento y asistente IA |
| **API Backend (Health)** | https://sibila-backend-production.up.railway.app/api/v1/health | Verificación de estado y versión del servidor Express 5 |
| **Documentación Swagger** | https://sibila-backend-production.up.railway.app/api/docs | Especificación OpenAPI 3.0 interactiva de los endpoints |
| **Orquestador n8n** | https://sibila-n8n-production.up.railway.app | Flujos productivos de indexación vectorial (Flow 1) y asistencia RAG (Flow 2) |

---

## 1. Ecosistema de 3 Repositorios Hermanos (`sibila-net`)

Todos los servicios operan sincronizados dentro de la red externa compartida `sibila-net`:

| Repositorio | Responsabilidad | Puerto | Enlace GitHub |
|---|---|---|---|
| **Backend + MySQL 8** (`sibila-desk-backend`) | API REST Express 5 POO, JWT, MySQL 8 InnoDB (13 tablas, Triggers, SPs), Swagger `/api/docs`, Analítica SQL y puente seguro hacia n8n/Qdrant | `:3000` / `:3306` | https://github.com/Anderson-Oloroso/sibila-desk-backend |
| **Frontend Web MPA** (`sibila-desk-frontend`) | Interfaz HTML/CSS/JS POO bitema Ivory/Obsidian, incidentes, dashboard SVG nativo, base de conocimiento y asistente IA con accesos demo por rol | `:8080` | https://github.com/JakelinMishelQuinoMartinez/sibila-desk-frontend |
| **Orquestación RAG + Docs** (`sibila-desk-n8n-rag`) | n8n local (Flow 1 y Flow 2), scripts Qdrant Cloud Web (`3072` dims `Cosine`), System Prompt y reportes oficiales | `:5678` | https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag |

![Flujo n8n Qdrant Cloud y Google Gemini](./docs/diagrams/flujo-n8n-qdrant-rag.svg)

---

## 2. Arranque Integrado de los 3 Repositorios

1. Crear una sola vez la red compartida:
   ```bash
   docker network create sibila-net
   ```
2. Levantar **Backend + MySQL 8** en `sibila-desk-backend`:
   ```bash
   cp .env.example .env
   docker compose up -d --build
   ```
3. Configurar y levantar **n8n + Qdrant Cloud** en este repositorio (`sibila-desk-n8n-rag`):
   ```bash
   cp .env.example .env
   # Completar QDRANT_URL, QDRANT_API_KEY, GEMINI_API_KEY, SIBILA_INTERNAL_KEY, N8N_ENCRYPTION_KEY y credenciales MySQL
   npm install
   npm run setup:qdrant
   docker compose up -d
   ```
   Luego importar y publicar ambos flujos de `workflows/` siguiendo [workflows/README.md](./workflows/README.md), sincronizar la base inicial y auditar paridad 1:1 (`25/25`):
   ```bash
   npm run verify:replica
   ```
4. Levantar **Frontend Web** en `sibila-desk-frontend`:
   ```bash
   docker compose up -d --build
   ```
5. Abrir la plataforma en `http://localhost:8080`, Swagger en `http://localhost:3000/api/docs` y n8n en `http://localhost:5678`.

---

## 3. Credenciales Demo Rápidas (1 por Rol · `seed.sql`)

| Rol | Correo Electrónico | Contraseña | Área |
|---|---|---|---|
| `ADMIN` | `admin@sibiladesk.local` | `SibilaAdmin2026!` | `IT_SUPPORT` |
| `SUPPORT_LEAD` | `lead.support@sibiladesk.local` | `SibilaLead2026!` | `IT_SUPPORT` |
| `SUPPORT_TECH` | `tech.software@sibiladesk.local` | `SibilaTech2026!` | `IT_SUPPORT` |
| `REQUESTER` | `ops.requester1@sibiladesk.local` | `SibilaReq2026!` | `OPERATIONS` |

---

## 4. Índice Completo de Documentación y Diagramas

### Informes de Auditoría, Pruebas y Presentación
- [Informe de Análisis de Datos (7 KPIs SQL vs Dashboard SVG)](./docs/data-analysis-report.md)
- [Documento de las 10 Pruebas Funcionales Obligatorias](./docs/functional-tests-report.md)
- [Guion y Estructura de Presentación Final](./docs/final-presentation.md)
- [Guía Explicativa de Flujos n8n (PDF)](./docs/guia-flujos-n8n-sibila-desk.pdf)
- [System Prompt Inalterable — Asistente RAG Sibila Desk](./prompts/system-prompt-sibila-rag.md)
- [Guía de Importación y Publicación de Flujos n8n](./workflows/README.md)
- [Flujo 1 JSON — Indexación en Qdrant Cloud](./workflows/01-knowledge-indexing-replica.json)
- [Flujo 2 JSON — Asistencia Inteligente RAG](./workflows/02-rag-intelligent-assist.json)
- [Trazabilidad de IA (`AI_USAGE.md`)](./AI_USAGE.md)
- [Registro de Cambios (`CHANGELOG.md`)](./CHANGELOG.md)
- [Plantilla de Pull Request](./.github/pull_request_template.md)

### Diagramas Oficiales (`docs/diagrams/`)
- [Modelo Físico Relacional MySQL 8](./docs/diagrams/modelo-fisico-mysql.svg)
- [Arquitectura y Flujo Backend POO](./docs/diagrams/flujo-backend-poo.svg)
- [Arquitectura Frontend POO y Gráficos SVG](./docs/diagrams/flujo-frontend-poo.svg)
- [Pipeline n8n, Qdrant Cloud y Google Gemini](./docs/diagrams/flujo-n8n-qdrant-rag.svg)
- [Gobernanza GitFlow y SemVer](./docs/diagrams/flujo-gitflow-semver.svg)
- [Paleta Oficial Ivory / Obsidian](./docs/diagrams/paleta-colores-sibila-desk.svg)

---

## 5. Estructura del Repositorio

```text
sibila-desk-n8n-rag/
├── .github/
│   └── pull_request_template.md
├── docker-compose.yml
├── qdrant/                        # Scripts POO hacia Qdrant Cloud Web (setup y verifyReplica)
├── workflows/                     # Flujos n8n exportados en JSON (sin credenciales) y guía
├── prompts/                       # System Prompt inalterable versionado (0 emojis)
├── docs/
│   ├── diagrams/                  # 6 diagramas SVG oficiales del sistema
│   ├── data-analysis-report.md    # Informe de Análisis de Datos (7 KPIs SQL verificados)
│   ├── functional-tests-report.md    # Evidencia de las 10 pruebas obligatorias
│   ├── final-presentation.md         # Guion y estructura de presentación final
│   └── guia-flujos-n8n-sibila-desk.pdf # Explicación documental de flujos separados
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── CHANGELOG.md
├── LICENSE
├── package.json
└── README.md
```

---

## 6. Convenciones y Flujo de Trabajo

- **Ramas GitFlow:** `main` (producción), `develop` (integración), `feature/us-XX-<slug>`, `fix/<scope>-<slug>`, `release/vX.Y.Z[-rc.N]`.
- **Versionamiento:** SemVer 2.0.0 (`v0.1.0` -> `v0.2.0` -> `v1.0.0` -> `v1.0.1-rc.1`).
- **Seguridad:** Ningún secreto, API key o archivo `.env` debe incluirse en commits ni en los archivos `workflows/*.json`.

---

## Enlaces de Acceso Rápido en Producción (Railway)

- **Aplicación Web (Frontend):** https://sibila-frontend-production-befe5b45.up.railway.app
- **API Backend (Health):** https://sibila-backend-production.up.railway.app/api/v1/health
- **Documentación Swagger:** https://sibila-backend-production.up.railway.app/api/docs
- **Orquestador n8n:** https://sibila-n8n-production.up.railway.app

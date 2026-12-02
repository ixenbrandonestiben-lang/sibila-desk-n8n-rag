# AI_USAGE — Registro de Tutoría Técnica y Trazabilidad de Uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `sibila-desk-n8n-rag`  
> **Versión SemVer:** `v1.0.1-rc.1`  
> **Equipo:** `Dev 1 (Anderson-Oloroso)` · `Dev 2 (JakelinMishelQuinoMartinez)` · `Dev 3 (ixenbrandonestiben-lang)`  
> **Última actualización:** `2026-12-01`

---

## 1. Declaración de Enfoque (Tutoría Técnica y Autoría del Equipo)

En este repositorio, las herramientas de inteligencia artificial se utilizaron estrictamente bajo un enfoque de **tutoría técnica, consulta conceptual, revisión de código y auditoría de arquitectura/seguridad**.

El diseño definitivo del sistema, la toma de decisiones de ingeniería, la implementación 100% Orientada a Objetos, la configuración de MySQL 8 InnoDB, la orquestación de flujos n8n + Qdrant Cloud Web + Google Gemini, las pruebas funcionales y la trazabilidad progresiva en Git (ramas `feature/*`, `release/*`, Pull Requests y merges a `develop` y `main`) fueron ejecutados, integrados y verificados directamente por los **3 desarrolladores del equipo**.

---

## 2. Herramientas y Modelos de IA Utilizados

| Herramienta / Modelo | Rol Permitido (Tutoría) | Etapas donde participó | Qué NO se delegó a la IA |
|---|---|---|---|
| Antigravity / Gemini (ROCAV-L) | Tutoría técnica, revisión SQL/Qdrant, verificación cruzada de contratos, estructuración de informes y auditoría QA pre-release | Días 1, 2, 3 y cierre `v1.0.1-rc.1` | Gestión real de credenciales/claves, ejecución en vivo y aprobación de Pull Requests hacia `develop`/`main` |
| GitHub Copilot | Sugerencias puntuales en scripts Node.js ESM (`qdrant/*.js`) y redacción inicial de documentación | Días 1 y 2 (`US-11`, `US-12`) | Decisiones de umbral RAG, validación E2E contra Qdrant Cloud y control de versiones GitFlow |

---

## 3. Participación por Etapa / Mini-Sprint

| Mini-Sprint | Hito SemVer | Uso de IA como Apoyo / Tutoría | Verificación Realizada por el Equipo |
|---|---|---|---|
| **Día 1 · Mini-Sprint 1** | `v0.1.0` | Validación de contratos iniciales, estructura de repositorios hermanos, tablas catálogo InnoDB y diseño de webhooks `HTTP Request`. | Carga del seed (`150/25/5/10/4/4`), creación de índices en Qdrant Cloud Web y verificación de `setup:qdrant`. |
| **Día 2 · Mini-Sprint 2** | `v0.2.0` | Revisión de estrategias POO (`AnalyticsStrategy`, `ChartRendererStrategy` SVG nativo), manejo de errores y validación JWT por roles/áreas. | Pruebas E2E reales Frontend -> Express -> n8n -> Gemini/Qdrant Cloud -> MySQL y verificación Swagger `/api/docs`. |
| **Día 3 · Mini-Sprint 3** | `v1.0.0` | Revisión de checklists de seguridad, diagrama SVG del ecosistema y estructuración de informes de QA/Análisis. | Validación de diagramas SVG (`6/6`), `verify:replica` (`25/25` `IN_SYNC`) y release inicial `v1.0.0`. |
| **Cierre Pre-Auditoría** | `v1.0.1-rc.1` | Consolidación de cifras SQL reales de los 7 KPIs, registro de las 10 pruebas E2E en vivo y enlaces cruzados entre los 3 repositorios. | Re-ejecución completa contra el seed sanitizado (`150/25`), confirmación `10/10` pruebas QA y tag `v1.0.1-rc.1`. |

---

## 4. Componentes Asistidos por Desarrollador

### 4.1 Dev 1 (`Anderson-Oloroso` · Core Backend, MySQL 8, Auth JWT, Swagger & Release)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `database/ddl/*.sql`, `database/dml/seed.sql` | Revisión de Triggers (`resolved_at`, `sync_pending`), Stored Procedures (`sp_get_analytics_summary`, `sp_close_ai_query`, `sp_mark_article_synced`) | Ejecución real en `sibila-mysql`, verificación `0` incidentes incoherentes y `150/25` | `sibila-desk-backend` `US-02` |
| `src/modules/*`, `src/adapters/*`, `src/config/swagger.json` | Revisión de arquitectura en capas ESM, adaptador `N8nWebhookAdapter`, `QdrantSyncAdapter` y contratos OpenAPI 3.0.3 | Pruebas en vivo `/api/docs`, `validate:version` y auditoría RBAC (`401`/`403`/`503`) | `sibila-desk-backend` PR #9, PR #10 |

### 4.2 Dev 2 (`JakelinMishelQuinoMartinez` · Analítica SQL, Frontend POO & Gráficos SVG)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `database/dql/analytics.sql` & `src/strategies/*.strategy.js` | Revisión de Patrón Strategy polimórfico y paridad con `sp_get_analytics_summary` | Contraste exacto 7/7 KPIs SQL vs API y Dashboard SVG en `docs/data-analysis-report.md` | `sibila-desk-backend` `US-06`, `US-10` |
| `js/strategies/*.js`, `js/pages/*.js` | Orientación SVG DOM (`createElementNS` sin Chart.js ni Canvas) y contraste WCAG AA | Pruebas `node --test`, auditoría anti-XSS y temas Ivory/Obsidian | `sibila-desk-frontend` PR #1–#5 |

### 4.3 Dev 3 (`ixenbrandonestiben-lang` · n8n Local, Qdrant Cloud Web, Gemini RAG & QA)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `docker-compose.yml` & `qdrant/*.js` | Revisión de arquitectura POO (`QdrantConfig`, `QdrantCollectionManager`, `QdrantReplicaAuditor`) y red externa `sibila-net` | `node --check`, `npm run setup:qdrant` y `npm run verify:replica` (`25/25` `IN_SYNC`) | `d6a48a0`, `2f612e8` (`US-11`) |
| `prompts/system-prompt-sibila-rag.md` & `workflows/*.json` | Revisión de System Prompt anti-alucinación (0 emojis), nodos `HTTP Request` Gemini/Qdrant y manejo `NO_RESULTS`/`503` | Pruebas en vivo Flow 1 (`sync_state` + `upsert`) y Flow 2 (`ANSWERED`/`NO_RESULTS`/`503`) | `2a4c4ae`, `a6747c1`, `29af26b` (`US-12`) |
| `docs/diagrams/*.svg`, `docs/functional-tests-report.md`, `docs/data-analysis-report.md`, `docs/final-presentation.md` | Estructuración y llenado con salidas observadas de QA (10/10 pruebas), 7 KPIs SQL y guion de presentación | Verificación XML/SVG (6/6), ejecución real 10/10 pruebas, 7/7 KPIs SQL y cierre `v1.0.1-rc.1` | `release/v1.0.1-rc.1` (`US-10`, `US-15`) |

---

## 5. Decisiones Técnicas Validadas y Criterio Propio del Equipo

| Decisión Técnica | Alternativa Descartada | Por qué el Equipo Tomó Esta Decisión |
|---|---|---|
| **MySQL 8 InnoDB con 6 tablas de catálogos + 2 Triggers + 3 SPs** | PostgreSQL, Spring Boot, JPA o `ENUM` sueltos | Garantiza integridad referencial estricta, cálculo automático de `resolved_at` y `sync_pending`, y reduce 7 consultas KPI a 1 llamada compilada (`sp_get_analytics_summary`). |
| **100% POO en inglés (`nombre.tipo.js`, `dtos/`, `strategies/`, `routers/index.js`)** | Código procedimental o mezclado español/inglés | Mantiene encapsulamiento (`#`), herencia, polimorfismo y cero dependencias circulares entre módulos. |
| **Gráficos 100% SVG nativo + 0 emojis (`ChartRendererStrategy`)** | Chart.js, HTML5 Canvas o emojis en UI | SVG escala nítido, respeta los tokens bitema (*Ivory/Obsidian*) y mantiene sobriedad visual corporativa. |
| **Servidor Node.js estático + Compose propio por repositorio** | Nginx y megacompose monolítico | Evita errores CORS de ES Modules, inyecta `/runtime-config.js` y aísla cada repositorio hermano en `sibila-net`. |
| **Qdrant Cloud Web (`3072 Cosine`) + nodos `HTTP Request` en n8n con Gemini** | Contenedor local Qdrant, OpenRouter o nodo automático LangChain | Evita duplicados (`point.id === knowledge_articles.id`), controla dimensionalidad exacta `3072` y mantiene la réplica 1:1 con MySQL 8. |

---

## 6. Checklist de Verificación Humana Previa a Release (`v1.0.1-rc.1`)

- [x] Todas las consultas de Swagger (`/api/docs` con `Bearer JWT`) fueron probadas por el equipo.
- [x] Los 7 KPIs del Dashboard SVG coinciden al 100% con las consultas reales de `database/dql/analytics.sql`.
- [x] La réplica `knowledge_articles` <-> `sibila_knowledge_articles` (`3072` dims `Cosine`) fue auditada 1:1 con `npm run verify:replica` (`25/25`, `IN_SYNC`).
- [x] Las 10 pruebas funcionales obligatorias fueron ejecutadas y documentadas en `docs/functional-tests-report.md`.
- [x] `.env` quedó fuera de Git; `.env.example` y `workflows/*.json` están libres de claves, tokens y contraseñas.
- [x] El historial de commits y PRs en `develop` y `main` refleja trabajo progresivo e individual de los 3 desarrolladores.

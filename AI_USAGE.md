# AI_USAGE — Registro de Tutoría Técnica y Trazabilidad de Uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `[sibila-desk-backend | sibila-desk-frontend | sibila-desk-n8n-rag]`  
> **Versión SemVer:** `v1.0.0` *(actualizar según hito: `v0.1.0` / `v0.2.0` / `v1.0.0`)*  
> **Equipo:** `[Nombre Dev 1 - Líder]` · `[Nombre Dev 2]` · `[Nombre Dev 3]`  
> **Última actualización:** `[AAAA-MM-DD]`

---

## 1. Declaración de Enfoque (Tutoría Técnica y Autoría del Equipo)

En este repositorio, las herramientas de inteligencia artificial se utilizaron estrictamente bajo un enfoque de **tutoría técnica, consulta conceptual, revisión de código y auditoría de arquitectura/seguridad**.  

El diseño definitivo del sistema, la toma de decisiones de ingeniería, la implementación 100% Orientada a Objetos, la configuración de MySQL 8 InnoDB, la orquestación de flujos n8n + Qdrant Cloud Web + Google Gemini, las pruebas funcionales y la trazabilidad progresiva en Git (ramas `feature/*`, Pull Requests y merges a `develop` y `main`) fueron ejecutados, integrados y verificados directamente por los **3 desarrolladores del equipo**.

---

## 2. Herramientas y Modelos de IA Utilizados

| Herramienta / Modelo | Rol Permitido (Tutoría) | Etapas donde participó | Qué NO se delegó a la IA |
|---|---|---|---|
| `[Ej. Gemini / Antigravity / Claude]` | Planificación Scrum, validación de patrones POO y revisión de código/SQL | `[Sprint 1 / Sprint 2 / Sprint 3]` | Implementación integral autónoma, ejecución ciega sin pruebas humanas ni commits sin revisión |
| `[Otra herramienta si aplica]` | `[Ej. Revisión de queries SQL o redacción de pruebas]` | `[Etapa]` | `[Responsabilidad humana]` |

---

## 3. Participación por Etapa / Mini-Sprint

| Mini-Sprint | Hito SemVer | Uso de IA como Apoyo / Tutoría | Verificación Realizada por el Equipo |
|---|---|---|---|
| **Día 1 · Mini-Sprint 1** | `v0.1.0` | Validación de contratos iniciales, estructura de repositorios hermanos, tablas catálogo InnoDB y diseño de webhooks `HTTP Request`. | Creación manual de repos/ramas, carga y conteo del seed (`150/25/5/10/4/4`) y pruebas directas en Qdrant Cloud Web. |
| **Día 2 · Mini-Sprint 2** | `v0.2.0` | Revisión de estrategias POO (`AnalyticsStrategy`, `ChartRendererStrategy` SVG nativo), manejo de errores y validación JWT por roles/áreas. | Pruebas E2E reales desde Frontend → Express → n8n → Gemini/Qdrant Cloud → MySQL y verificación de Swagger `/api/docs`. |
| **Día 3 · Mini-Sprint 3** | `v1.0.0` | Revisión de checklists de seguridad, auditoría de casos borde y estructuración de informes técnicos. | Ejecución humana y capturas de las 10 pruebas obligatorias, contraste SQL directa vs Dashboard y release SemVer `v1.0.0`. |

---

## 4. Componentes Asistidos por Desarrollador *(Secciones Independientes)*

> Cada integrante completa únicamente su propia subsección antes del merge a `release/v1.0.0` para evitar conflictos de Git.

### 4.1 Dev 1 (Líder · Core Backend, MySQL 8, Auth JWT, Swagger & Release)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `[Ej. database/ddl/routines.sql]` | `[Revisión de sintaxis de Triggers y SPs]` | `[Ejecución directa en MySQL 8 verificando resolved_at y sync_pending]` | `[PR #X / hash]` |
| `[Ej. src/modules/auth/*]` | `[Revisión de claims JWT por rol y área]` | `[Pruebas 401/403 en Swagger /api/docs]` | `[PR #X / hash]` |
| `[Agregar fila]` | `[...]` | `[...]` | `[...]` |

### 4.2 Dev 2 (Analítica SQL, Core Frontend POO & Gráficos SVG)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `[Ej. src/strategies/*.strategy.js]` | `[Revisión de Patrón Strategy polimórfico]` | `[Contraste exacto contra dql/analytics.sql]` | `[PR #X / hash]` |
| `[Ej. public/js/strategies/*.strategy.js]` | `[Orientación SVG DOM createElementNS sin Chart.js]` | `[Pruebas responsive bitema Ivory/Obsidian]` | `[PR #X / hash]` |
| `[Agregar fila]` | `[...]` | `[...]` | `[...]` |

### 4.3 Dev 3 (n8n Local, Qdrant Cloud Web, Gemini RAG & QA)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `[Ej. workflows/02-rag-intelligent-assist.json]` | `[Revisión de System Prompt y manejo NO_RESULTS/ERROR]` | `[Ejecución de Pruebas #1, #2, #3, #6, #8]` | `[PR #X / hash]` |
| `[Ej. qdrant/qdrantReplica.auditor.js]` | `[Validación de índices payload Cosine 3072]` | `[Verificación 1:1 con npm run verify:replica]` | `[PR #X / hash]` |
| `[Agregar fila]` | `[...]` | `[...]` | `[...]` |

---

## 5. Decisiones Técnicas Validadas y Criterio Propio del Equipo

Lista de decisiones arquitectónicas donde el equipo definió o corrigió el rumbo técnico frente a opciones genéricas:

| Decisión Técnica | Alternativa Descartada | Por qué el Equipo Tomó Esta Decisión |
|---|---|---|
| **MySQL 8 InnoDB con 6 tablas de catálogos + 2 Triggers + 3 SPs** | PostgreSQL, Spring Boot, JPA o `ENUM` sueltos | Garantiza integridad referencial estricta, cálculo automático de `resolved_at` y `sync_pending`, y reduce 7 consultas KPI a 1 llamada compilada (`sp_get_analytics_summary`). |
| **100% POO en inglés (`nombre.tipo.js`, `dtos/`, `strategies/`, `routers/index.js`)** | Código procedimental o mezclado español/inglés | Mantiene encapsulamiento (`#`), herencia, polimorfismo y cero dependencias circulares entre módulos. |
| **Gráficos 100% SVG nativo + 0 emojis (`ChartRendererStrategy`)** | Chart.js, HTML5 Canvas o emojis en UI | SVG escala nítido, respeta los tokens bitema (*Ivory/Obsidian*) y mantiene sobriedad visual corporativa. |
| **Servidor Node.js estático + Compose propio por repositorio** | Nginx y megacompose monolítico | Evita errores CORS de ES Modules, inyecta `/runtime-config.js` y aísla cada repositorio hermano en `sibila-net`. |
| **Qdrant Cloud Web (`3072 Cosine`) + nodos `HTTP Request` en n8n con Gemini** | Contenedor local Qdrant, OpenRouter o nodo automático LangChain | Evita duplicados (`point.id === knowledge_articles.id`), controla dimensionalidad exacta `3072` y mantiene la réplica 1:1 con MySQL 8. |
| `[Decisión adicional descubierta durante el sprint]` | `[...]` | `[...]` |

---

## 6. Checklist de Verificación Humana Previa a Release (`v1.0.0`)

- [ ] Todas las consultas de Swagger (`/api/docs` con `Bearer JWT`) fueron probadas manualmente por el equipo.
- [ ] Los 7 KPIs del Dashboard SVG coinciden al 100% con las consultas reales de `database/dql/analytics.sql`.
- [ ] La réplica `knowledge_articles` ↔ `sibila_knowledge_articles` (`3072` dims `Cosine`) fue auditada 1:1 con `npm run verify:replica`.
- [ ] Las 10 pruebas funcionales obligatorias fueron ejecutadas y documentadas en `docs/functional-tests-report.md`.
- [ ] `.env` quedó fuera de Git; `.env.example` y `workflows/*.json` están libres de claves, tokens y contraseñas.
- [ ] El historial de commits y PRs en `develop` y `main` refleja trabajo progresivo e individual de los 3 desarrolladores.

# Guion y Estructura de Presentacion Final — Sibila Desk

> **Proyecto:** Sibila Desk — Plataforma de Gestion de Incidentes TI, Analitica SQL Real y Asistencia Tecnica RAG  
> **Lema Principal (Portada):** *Sabiduria verificada para cada incidente.*  
> **Lema de Cierre:** *Menos ruido. Soluciones con respaldo.*  
> **Repositorio:** `sibila-desk-n8n-rag` · **Archivo:** `docs/final-presentation.md`  
> **Responsable:** Dev 3 (con participacion equitativa de Dev 1, Dev 2 y Dev 3) · **Historia:** `US-15`  
> **Lineamiento Visual:** Tema **Obsidian Oracle** (`#0B0B0D`, superficie `#141418`, acento `#E5A43B`) · **0 emojis**

---

## 1. Lineamientos Visuales de la Presentacion (`07-identidad-de-marca.md`)

- **Portada:** Fondo `#0B0B0D` (*Obsidian Oracle*), **Lockup Vertical Oscuro** (`logo-sibila-desk-vertical-dark.png`), titulo **Sibila Desk** y lema *"Sabiduria verificada para cada incidente."*
- **Diapositivas internas:** **Lockup Horizontal Oscuro** (`logo-sibila-desk-horizontal-dark.png`) en esquina superior, tipografia `Plus Jakarta Sans` / `Inter` para titulos y `JetBrains Mono` para SQL, endpoints y scores Cosine.
- **Diagramas oficiales a incrustar (desde `docs/diagrams/`):**
  - `modelo-fisico-mysql.svg`
  - `flujo-backend-poo.svg`
  - `flujo-frontend-poo.svg`
  - `flujo-n8n-qdrant-rag.svg`
  - `flujo-gitflow-semver.svg`
  - `paleta-colores-sibila-desk.svg`
- **Regla estricta:** **0 emojis** en diapositivas, notas del presentador y capturas.

---

## 2. Estructura de Diapositivas (11 Slides · 12 a 15 Minutos Totales)

| Slide | Titulo | Contenido Clave y Recurso Visual | Expositor | Tiempo |
|---|---|---|---|---|
| **01** | **Portada — Sibila Desk** | Lockup Vertical Oscuro, lema *"Sabiduria verificada para cada incidente."*, integrantes del equipo y version `v1.0.0`. | Dev 1 (Lider) | 0:45 |
| **02** | **Problema Operativo y Propuesta de Valor** | Incidentes repetitivos, conocimiento disperso y riesgo de alucinaciones en IA generica vs arquitectura RAG verificada + analitica SQL real. | Dev 1 (Lider) | 1:00 |
| **03** | **Arquitectura de 3 Repositorios Hermanos** | `sibila-desk-backend`, `sibila-desk-frontend` y `sibila-desk-n8n-rag` unidos en `sibila-net` (composes limpios, sin Nginx, Qdrant Cloud Web). | Dev 1 (Lider) | 1:15 |
| **04** | **Modelo Relacional MySQL 8 InnoDB y Seguridad JWT** | Diagrama `modelo-fisico-mysql.svg`: 6 tablas catalogo, 7 tablas core, 2 Triggers, 3 Stored Procedures, seed `150/25`, JWT por rol/area y Swagger `/api/docs`. | Dev 1 (Lider) | 1:30 |
| **05** | **Arquitectura Backend POO y Analitica SQL Real (RF06)** | Diagrama `flujo-backend-poo.svg`: capas POO (`nombre.tipo.js`, `dtos/`, `strategies/`), `sp_get_analytics_summary` y los 7 KPIs auditables contra `dql/analytics.sql`. | Dev 2 | 1:30 |
| **06** | **Frontend Multipagina POO y Graficos 100% SVG Nativo (RF07)** | Diagramas `flujo-frontend-poo.svg` y `paleta-colores-sibila-desk.svg`: bitema *Ivory/Obsidian*, `ChartRendererStrategy` (sin Chart.js/Canvas), whitelist Node y anti-XSS. | Dev 2 | 1:15 |
| **07** | **Resultados del Informe de Analisis de Datos** | Resumen ejecutivo de `docs/data-analysis-report.md`: contraste SQL vs Dashboard SVG (Prueba #5) y 3 conclusiones operativas con evidencia. | Dev 2 | 1:15 |
| **08** | **Pipeline RAG: n8n Local, Qdrant Cloud Web y Google Gemini** | Diagrama `flujo-n8n-qdrant-rag.svg`: replica exacta 1:1 (`3072` dims `Cosine`, `point.id === article_id`), Flow 1 (`upsert`/`sync_state`), Flow 2 (umbral `0.72`, corte `NO_RESULTS`, `gemini-2.5-flash` `temp 0.1`). | Dev 3 | 1:45 |
| **09** | **Verificacion QA: 10 Pruebas Obligatorias** | Matriz de `docs/functional-tests-report.md` (10/10 aprobadas): grounding real (#1/#2), anti-alucinacion (#3), desactivacion 1:1 (#6), resiliencia `503` (#8) y calificacion 1-5 (#10). | Dev 3 | 1:15 |
| **10** | **Gobernanza GitFlow, SemVer 2.0.0 y Uso Etico de IA** | Diagrama `flujo-gitflow-semver.svg`: ramas `main`/`develop`/`feature/*`, tags `v0.1.0` → `v0.2.0` → `v1.0.0`, trazabilidad `AI_USAGE.md` y 0 secretos en Git. | Dev 1 / Dev 3 | 1:00 |
| **11** | **Demo en Vivo y Cierre** | Demo integrada E2E cronometrada (3 bloques) + cierre con lema *"Menos ruido. Soluciones con respaldo."* | Equipo (3 Devs) | 3:30 |

---

## 3. Guion de Demo en Vivo Cronometrado (3 Minutos 30 Segundos)

### Bloque A · Dev 1 (0:00 – 1:00) — Backend, Seguridad JWT y Swagger
1. Mostrar los 3 contenedores corriendo en `sibila-net` (`mysql`, `backend`, `frontend`, `n8n`) y confirmar que Qdrant corre en **Qdrant Cloud Web**.
2. Abrir Swagger `/api/docs`, ejecutar `POST /api/v1/auth/login` con usuario TI, copiar el JWT en **Authorize (`Bearer`)** y mostrar `GET /api/v1/health` y `GET /api/v1/catalogs`.
3. Mostrar en 10 segundos el rechazo `403` o alcance por area para rol `REQUESTER`.

### Bloque B · Dev 2 (1:00 – 2:10) — Frontend Bitema, Incidentes y Dashboard SVG
1. Iniciar sesion en `/index.html` (destacando Lockup Vertical y cambio de tema *Ivory Editorial* / *Obsidian Oracle*).
2. En `/pages/incidents.html`, aplicar filtros combinados por categoria, prioridad y fechas (Prueba #4) y abrir el enlace directo al asistente.
3. En `/pages/dashboard.html`, mostrar las tarjetas KPI y los 4 graficos **100% SVG nativo** reaccionando a filtros, mencionando la coincidencia exacta contra `dql/analytics.sql` (Prueba #5).

### Bloque C · Dev 3 (2:10 – 3:30) — Qdrant Cloud 1:1, RAG Anti-Alucinacion y Rating 1–5
1. Mostrar en `/pages/knowledge.html` un articulo activo y verificado, y el resultado de `npm run verify:replica` confirmando replica 1:1 (`3072 Cosine`) en Qdrant Cloud Web.
2. En `/pages/assistant.html`, ejecutar una consulta sobre un incidente real de conectividad: mostrar `suggestedSolution`, `recommendedSteps` y `sources` con porcentaje de similitud Cosine (Prueba #1).
3. Ejecutar una consulta fuera de dominio documentado para demostrar el corte `NO_RESULTS` sin invocar al LLM (Prueba #3 — 0% alucinaciones).
4. Registrar una calificacion de `5` estrellas SVG en `RatingStarsComponent` y mostrarla reflejada en el historial del incidente (Pruebas #9 y #10).

---

## 4. Checklist Previo a la Exposicion

- [ ] Contenedores activos en `sibila-net` y `npm run verify:replica` ejecutado sin discrepancias.
- [ ] Credenciales demo verificadas y pestana de Swagger `/api/docs`, Frontend `:8080`, n8n `:5678` y Qdrant Cloud Web abiertas.
- [ ] Datos reales del seed (`150` incidentes / `25` articulos) cargados y tabla de `docs/data-analysis-report.md` completada.
- [ ] Capturas de las 10 pruebas adjuntas en `docs/functional-tests-report.md`.
- [ ] Temporizador probado para cumplir el reparto equitativo entre Dev 1, Dev 2 y Dev 3.

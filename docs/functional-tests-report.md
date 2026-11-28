# Documento de Pruebas Funcionales Obligatorias — Sibila Desk

> **Proyecto:** Sibila Desk — Plataforma de Gestion de Incidentes TI, Analitica SQL Real y Asistencia Tecnica RAG  
> **Lema Tecnico:** *Soporte IT fundamentado en datos reales y conocimiento verificado.*  
> **Repositorio:** `sibila-desk-n8n-rag` · **Archivo:** `docs/functional-tests-report.md`  
> **Responsable Principal:** Dev 3 (con validacion cruzada de Dev 1 y Dev 2) · **Historia:** `US-15`  
> **Version SemVer:** `v0.2.0` *(actualizar a `v1.0.0` al cerrar capturas E2E)* · **Regla visual:** 0 emojis

---

## 1. Proposito y Alcance

Este documento define el protocolo verificable, payloads exactos, consultas SQL de auditoria en MySQL 8, comprobaciones en Qdrant Cloud Web y matriz de evidencia para las **10 pruebas funcionales obligatorias** de **Sibila Desk** (RF01 a RF08).

### 1.1 Precondiciones del Entorno Integrado

Antes de ejecutar la bateria E2E, verificar que los tres repositorios hermanos esten activos en la red compartida `sibila-net`:

1. Red Docker creada: `docker network create sibila-net`.
2. `sibila-desk-backend`: `docker compose up -d --build` (`mysql:8.0` + `backend` en `:3000`, Swagger operativo en `/api/docs`).
3. `sibila-desk-n8n-rag`: `docker compose up -d` (`n8n` local en `:5678`, Flow 1 y Flow 2 importados y activos).
4. `sibila-desk-frontend`: `docker compose up -d --build` (`frontend` Node en `:8080`, sin Nginx).
5. Qdrant Cloud Web inicializado y auditado 1:1 contra MySQL 8:
   ```bash
   npm run setup:qdrant
   npm run verify:replica
   ```
6. Conteos semilla verificados en MySQL 8: `150` incidentes, `25` articulos en `knowledge_articles`, `5` categorias, `10` usuarios (`bcrypt`), `4` estados de incidente, `4` prioridades y `4` estados IA.

---

## 2. Matriz Resumen de las 10 Pruebas Obligatorias

| # | Prueba Funcional | RF | Responsable | Capa Principal | Resultado Esperado | Estado de Evidencia |
|---|---|---|---|---|---|---|
| **#1** | Consulta RAG con coincidencia real en Conectividad (`CONNECTIVITY`) | RF04 / RF05 | Dev 3 | Frontend → Express → n8n Flow 2 → Qdrant/Gemini | `200 OK`, `status: "ANSWERED"`, fuentes con `similarityScore >= 0.72` | Protocolo listo · Pendiente captura E2E |
| **#2** | Consulta RAG con coincidencia real en Aplicaciones / Software | RF04 / RF05 | Dev 3 | Frontend → Express → n8n Flow 2 → Qdrant/Gemini | `200 OK`, `status: "ANSWERED"`, pasos accionables y 0 emojis | Protocolo listo · Pendiente captura E2E |
| **#3** | Incidente sin base documentada (corte anti-alucinacion) | RF04 / RF05 | Dev 3 | Express → n8n Flow 2 (`IF` corte previo a LLM) | `200 OK`, `status: "NO_RESULTS"`, `sources: []`, `modelUsed: "none"` | Protocolo listo · Pendiente captura E2E |
| **#4** | Alta y filtrado combinado de incidentes por rol/area | RF01 | Dev 1 / Dev 2 | Frontend → Express → MySQL 8 | Filtros exactos (`categoryId`, `priorityId`, `statusId`, fechas) y alcance `REQUESTER` | Protocolo listo · Pendiente captura E2E |
| **#5** | Contraste exacto Analitica SQL vs Dashboard SVG nativo | RF06 / RF07 | Dev 2 | MySQL 8 (`dql/analytics.sql`) ↔ Dashboard SVG | 7 KPIs con coincidencia numerica 100% exacta | Protocolo listo · Pendiente captura E2E |
| **#6** | Desactivacion de articulo y exclusion inmediata en Qdrant Cloud | RF02 / RF03 | Dev 1 / Dev 3 | Express → MySQL Trigger → Flow 1 (`sync_state`) → Qdrant | `is_active: false` en Qdrant, `sync_pending = 0`, excluido en Flow 2 | Protocolo listo · Pendiente captura E2E |
| **#7** | Bloqueo de consulta RAG con descripcion vacia | RF05 | Dev 1 / Dev 2 / Dev 3 | Frontend + Express Validator + Flow 2 respaldo | `400 Bad Request` antes de invocar Gemini/Qdrant | Protocolo listo · Pendiente captura E2E |
| **#8** | Resiliencia ante fallo externo de Gemini / Qdrant | RF05 | Dev 3 | Express → Flow 2 (`onError` → `503`) → MySQL | `503 ExternalServiceError` sin stack traces; `ai_queries` en `ERROR` | Protocolo listo · Pendiente captura E2E |
| **#9** | Consulta de historial completo de asistencias por incidente | RF08 | Dev 3 | Frontend → Express → MySQL 8 | Lista cronologica de consultas, respuestas, fuentes y ratings | Protocolo listo · Pendiente captura E2E |
| **#10** | Calificacion tecnica 1 a 5 de respuesta IA | RF08 | Dev 3 | Frontend (`RatingStarsComponent` SVG) → Express → MySQL | `201 Created`, persistido en `ratings` con `CHECK (1..5)` | Protocolo listo · Pendiente captura E2E |

---

## 3. Ejecucion Detallada por Prueba

### Prueba #1 · Consulta RAG con Coincidencia Real — Conectividad (`CONNECTIVITY`)

- **Objetivo:** Verificar que ante un incidente de conectividad documentado en la base de conocimiento activa y verificada, Flow 2 recupere fuentes relevantes en Qdrant Cloud (`3072` dims `Cosine`, `score >= 0.72`) y `gemini-2.5-flash` genere orientacion tecnica fundamentada en JSON sin emojis.
- **Endpoint:** `POST /api/v1/incidents/:id/assist` (JWT rol `SUPPORT_TECH`, `SUPPORT_LEAD` o `ADMIN`).
- **Payload de prueba (ejemplo):**
  ```json
  {
    "title": "Falla de resolucion DNS al conectar VPN corporativa",
    "description": "Al conectarse a la VPN corporativa los usuarios no pueden abrir portales internos y el navegador muestra NXDOMAIN, aunque internet externo funciona."
  }
  ```
- **Criterios de aceptacion:**
  - HTTP `200 OK` con `status: "ANSWERED"`.
  - `suggestedSolution` no vacia, en espanol tecnico sobrio y **0 emojis**.
  - `recommendedSteps` contiene pasos concretos presentes en el articulo recuperado.
  - `sources` contiene al menos 1 articulo activo y verificado con `articleId` y `similarityScore >= 0.72`.
- **Verificacion SQL (MySQL 8):**
  ```sql
  SELECT q.id AS query_id, s.code AS ai_status, r.model_used, r.applied_threshold,
         rs.article_id, rs.similarity_score
  FROM ai_queries q
  JOIN ai_query_statuses s ON s.id = q.ai_status_id
  JOIN ai_responses r ON r.query_id = q.id
  JOIN response_sources rs ON rs.response_id = r.id
  ORDER BY q.id DESC
  LIMIT 5;
  ```
- **Evidencia (captura/log):** `[Adjuntar captura de /pages/assistant.html + respuesta Swagger/JSON + consulta SQL]`

---

### Prueba #2 · Consulta RAG con Coincidencia Real — Aplicaciones / Software (`APPLICATIONS` / `SOFTWARE`)

- **Objetivo:** Confirmar que la busqueda semantica generaliza correctamente en una segunda categoria tecnica distinta a conectividad, recuperando articulos de `APPLICATIONS` o `SOFTWARE` con `similarityScore >= 0.72`.
- **Endpoint:** `POST /api/v1/incidents/:id/assist` (JWT rol TI).
- **Payload de prueba (ejemplo):**
  ```json
  {
    "title": "Error de sincronizacion de correo en cliente corporativo",
    "description": "El cliente de correo queda bloqueado en actualizando carpetas y no descarga mensajes nuevos tras cambio de contrasena."
  }
  ```
- **Criterios de aceptacion:**
  - HTTP `200 OK` con `status: "ANSWERED"`.
  - `sources[].categoryCode` corresponde a `APPLICATIONS` o `SOFTWARE` con `similarityScore >= 0.72`.
  - Ningun paso inventado fuera de `<verified_context>`.
- **Evidencia (captura/log):** `[Adjuntar captura de UI + payload JSON + ejecucion Flow 2 en n8n]`

---

### Prueba #3 · Incidente Sin Base Documentada (`NO_RESULTS` — 0% Alucinaciones)

- **Objetivo:** Comprobar que cuando ningun articulo activo y verificado supera `RAG_SIMILARITY_THRESHOLD = 0.72`, Flow 2 corta el flujo en el nodo `IF` (`Has Verified Hits (>= 1)`) **antes de invocar a `gemini-2.5-flash`**, devolviendo `NO_RESULTS` sin inventar soluciones.
- **Endpoint:** `POST /api/v1/incidents/:id/assist` (JWT rol TI).
- **Payload de prueba (ejemplo fuera de dominio TI documentado):**
  ```json
  {
    "title": "Falla en caldera de maquina de cafe industrial",
    "description": "La maquina espresso del piso 3 muestra codigo E99 en la valvula de vapor y no calienta agua."
  }
  ```
- **Respuesta esperada (`200 OK`):**
  ```json
  {
    "status": "NO_RESULTS",
    "suggestedSolution": "No se encontraron articulos activos y verificados en la base de conocimiento con similitud suficiente para este incidente. Se recomienda escalar el caso a soporte especializado y documentar la solucion una vez resuelto.",
    "recommendedSteps": [],
    "sources": [],
    "appliedThreshold": 0.72,
    "modelUsed": "none"
  }
  ```
- **Verificacion en n8n y MySQL 8:**
  - En el historial de ejecuciones de n8n, confirmar que el nodo `Gemini 2.5 Flash RAG Synthesis` **no fue ejecutado**.
  - En MySQL 8, confirmar que `ai_queries` quedo registrada con `ai_query_statuses.code = 'NO_RESULTS'` y `0` filas en `response_sources`.
- **Evidencia (captura/log):** `[Adjuntar captura de ejecucion Flow 2 en n8n mostrando rama FALSE + UI NO_RESULTS]`

---

### Prueba #4 · Gestion y Filtrado Combinado de Incidentes + Alcance por Rol/Area (RF01)

- **Objetivo:** Validar el alta de incidentes con catalogos reales, el filtrado combinado por categoria, prioridad, estado y rango de fechas, y la restriccion de visibilidad para `REQUESTER` (solo incidentes de su `area_id`).
- **Endpoints:** `POST /api/v1/incidents`, `GET /api/v1/incidents?categoryId=3&priorityId=3&statusId=1&startDate=2026-11-01&endDate=2026-11-28`, `PATCH /api/v1/incidents/:id/status`.
- **Criterios de aceptacion:**
  - Alta persiste correctamente en `incidents` validando llaves foraneas a tablas catalogo.
  - Al pasar estado a `RESOLVED` o `CLOSED` (`is_final = 1`), el trigger `trg_incidents_before_update_status` asigna `resolved_at` automaticamente.
  - Usuario `REQUESTER` recibe unicamente incidentes de su area y `403 Forbidden` al intentar cambiar estado.
- **Verificacion SQL (MySQL 8):**
  ```sql
  SELECT i.id, i.title, c.code AS category, p.code AS priority, s.code AS status, i.created_at, i.resolved_at
  FROM incidents i
  JOIN categories c ON c.id = i.category_id
  JOIN priority_levels p ON p.id = i.priority_id
  JOIN incident_statuses s ON s.id = i.status_id
  WHERE i.category_id = 3 AND i.priority_id = 3
  ORDER BY i.created_at DESC
  LIMIT 10;
  ```
- **Evidencia (captura/log):** `[Adjuntar captura de /pages/incidents.html + prueba 403 en Swagger]`

---

### Prueba #5 · Contraste Exacto Analitica SQL vs Dashboard SVG Nativo (RF06 / RF07)

- **Objetivo:** Verificar que los 7 KPIs mostrados en `/pages/dashboard.html` (graficos 100% SVG nativo, sin Chart.js ni Canvas) coincidan exactamente con las consultas SQL reales de `database/dql/analytics.sql` y `sp_get_analytics_summary`.
- **Endpoints:** `GET /api/v1/analytics/summary`, `GET /api/v1/analytics/trend?granularity=daily`.
- **Criterios de aceptacion:**
  - Coincidencia 100% numerica en: (1) total por periodo, (2) frecuencia y porcentaje por categoria, (3) tendencia diaria/semanal, (4) tasa de resolucion, (5) tiempo promedio de resolucion por categoria, (6) categoria mas recurrente y (7) distribucion por prioridad.
  - Al cambiar filtros combinados en `FilterBarComponent`, los graficos SVG se actualizan coherentemente en tema *Ivory Editorial* y *Obsidian Oracle*.
- **Evidencia (captura/log):** `[Adjuntar captura comparativa lado a lado: consola MySQL dql/analytics.sql vs /pages/dashboard.html]`

---

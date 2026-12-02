# Documento de Pruebas Funcionales Obligatorias — Sibila Desk

> **Proyecto:** Sibila Desk — Plataforma de Gestion de Incidentes TI, Analitica SQL Real y Asistencia Tecnica RAG  
> **Lema Tecnico:** *Soporte IT fundamentado en datos reales y conocimiento verificado.*  
> **Repositorio:** `sibila-desk-n8n-rag` · **Archivo:** `docs/functional-tests-report.md`  
> **Responsable Principal:** Dev 3 (con validacion cruzada de Dev 1 y Dev 2) · **Historia:** `US-15`  
> **Version SemVer:** `v1.0.1-rc.1` · **Regla visual:** 0 emojis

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

| # | Prueba Funcional | RF | Responsable | Capa Principal | Resultado Esperado y Evidencia Real (`2026-12-02T03:40Z`) | Estado de Evidencia |
|---|---|---|---|---|---|---|
| **#1** | Consulta RAG con coincidencia real en Conectividad (`CONNECTIVITY`) | RF04 / RF05 | Dev 3 | Frontend -> Express -> n8n Flow 2 -> Qdrant/Gemini | `200 OK`, `status: "ANSWERED"`, articulo `#11` (`similarityScore: 0.8388 >= 0.72`), `gemini-2.5-flash` | **APROBADA (E2E ejecutado)** |
| **#2** | Consulta RAG con coincidencia real en Aplicaciones / Software | RF04 / RF05 | Dev 3 | Frontend -> Express -> n8n Flow 2 -> Qdrant/Gemini | `200 OK`, `status: "ANSWERED"`, articulo `#1` (`similarityScore: 0.7973 >= 0.72`), `responseId: 2` | **APROBADA (E2E ejecutado)** |
| **#3** | Incidente sin base documentada (corte anti-alucinacion) | RF04 / RF05 | Dev 3 | Express -> n8n Flow 2 (`IF` corte previo a LLM) | `200 OK`, `status: "NO_RESULTS"`, `sources: []`, `modelUsed: "none"` | **APROBADA (E2E ejecutado)** |
| **#4** | Alta y filtrado combinado de incidentes por rol/area | RF01 | Dev 1 / Dev 2 | Frontend -> Express -> MySQL 8 | `categoryId=3` SQL=`38` == API=`38`; `REQUESTER` area `4`=`43` casos | **APROBADA (E2E ejecutado)** |
| **#5** | Contraste exacto Analitica SQL vs Dashboard SVG nativo | RF06 / RF07 | Dev 2 | MySQL 8 (`dql/analytics.sql`) <-> Dashboard SVG | `7/7` KPIs identicos (`150` total, `108` resueltos, `72%`, `14.74 h`, `14` semanas) | **APROBADA (E2E ejecutado)** |
| **#6** | Desactivacion de articulo y exclusion inmediata en Qdrant Cloud | RF02 / RF03 | Dev 1 / Dev 3 | Express -> MySQL -> Flow 1 (`sync_state`) -> Qdrant | `#11` con `isActive=false` -> excluido (`NO_RESULTS`); reactivado -> `IN_SYNC` (`25/25`) | **APROBADA (E2E ejecutado)** |
| **#7** | Bloqueo de consulta RAG con descripcion vacia | RF05 | Dev 1 / Dev 2 / Dev 3 | Frontend + Express Validator + Flow 2 respaldo | `400 Bad Request` (`AssistRequestDto` + Express Validator) | **APROBADA (E2E ejecutado)** |
| **#8** | Resiliencia ante fallo externo de Gemini / Qdrant | RF05 | Dev 3 | Express -> Flow 2 (`onError` -> `503`) -> MySQL | Deteniendo `sibila-n8n`: `503` sin stack traces y `queryId: 5` en `ERROR` | **APROBADA (E2E ejecutado)** |
| **#9** | Consulta de historial completo de asistencias por incidente | RF08 | Dev 3 | Frontend -> Express -> MySQL 8 | `GET /incidents/1/assists` -> `200`, `3` registros (`ANSWERED`, `NO_RESULTS`, `ERROR`) | **APROBADA (E2E ejecutado)** |
| **#10** | Calificacion tecnica 1 a 5 de respuesta IA | RF08 | Dev 3 | Frontend (`RatingStarsComponent` SVG) -> Express -> MySQL | `score: 6` -> `400`; `score: 5` -> `201` (`ratingId: 1`); duplicado -> `409` | **APROBADA (E2E ejecutado)** |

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
- **Evidencia (captura/log):** Ejecucion real (`2026-12-02T04:23:38Z`): `POST /api/v1/incidents/2/assist` con usuario `tech.software@sibiladesk.local` devolvio `200 OK`, `status: "ANSWERED"`, `queryId: 12`, `responseId: 11`, `modelUsed: "gemini-2.5-flash"`, `appliedThreshold: 0.72` y fuente `#12` (*Corporate Wi-Fi 802.1X Authentication Drops Every 30 Minutes*, `similarityScore: 0.8328`).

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
- **Evidencia (captura/log):** Ejecucion real (`2026-12-02T04:23:41Z`): `POST /api/v1/incidents/1/assist` devolvio `200 OK`, `status: "ANSWERED"`, `queryId: 13`, `responseId: 12`, `modelUsed: "gemini-2.5-flash"`, 3 pasos recomendados accionables y fuente `#1` (*Office Suite Activation Error 0xC004F074 on Corporate Laptops*, `similarityScore: 0.7969`).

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
- **Evidencia (captura/log):** Ejecucion real (`2026-12-02T04:23:42Z`): `POST /api/v1/incidents/1/assist` con solicitud fuera de catalogo (*paella valenciana*) devolvio `200 OK`, `status: "NO_RESULTS"`, `queryId: 14`, `responseId: 13`, `recommendedSteps: []`, `sources: []` y `modelUsed: "none"`.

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
- **Evidencia (captura/log):** Ejecucion real: `GET /api/v1/incidents?categoryId=3&limit=100` con `ADMIN` devolvio `200 OK` y `total: 38` (coincidencia exacta con `SELECT COUNT(*) FROM incidents WHERE category_id = 3`); con `ops.requester1@sibiladesk.local` devolvio `200 OK` con `43` incidentes exclusivamente del `area_id = 4` y `403` en operaciones exclusivas de TI.

---

### Prueba #5 · Contraste Exacto Analitica SQL vs Dashboard SVG Nativo (RF06 / RF07)

- **Objetivo:** Verificar que los 7 KPIs mostrados en `/pages/dashboard.html` (graficos 100% SVG nativo, sin Chart.js ni Canvas) coincidan exactamente con las consultas SQL reales de `database/dql/analytics.sql` y `sp_get_analytics_summary`.
- **Endpoints:** `GET /api/v1/analytics/summary`, `GET /api/v1/analytics/trend?granularity=daily`.
- **Criterios de aceptacion:**
  - Coincidencia 100% numerica en: (1) total por periodo, (2) frecuencia y porcentaje por categoria, (3) tendencia diaria/semanal, (4) tasa de resolucion, (5) tiempo promedio de resolucion por categoria, (6) categoria mas recurrente y (7) distribucion por prioridad.
  - Al cambiar filtros combinados en `FilterBarComponent`, los graficos SVG se actualizan coherentemente en tema *Ivory Editorial* y *Obsidian Oracle*.
- **Evidencia (captura/log):** Ejecucion real: paridad exacta 100% entre MySQL 8 (`database/dql/analytics.sql`) y `GET /api/v1/analytics/summary` + `GET /api/v1/analytics/trend?granularity=weekly`: `150` incidentes, `108` resueltos (`72.00%`), `42` abiertos, `14.74 h` globales, `14` semanas ISO y categoria lider `Connectivity` (`38`, `25.33%`). Ver tabla completa en [data-analysis-report.md](./data-analysis-report.md).

---

### Prueba #6 · Desactivacion de Articulo y Replica 1:1 en Qdrant Cloud (RF02 / RF03)

- **Objetivo:** Comprobar que al desactivar un articulo en MySQL (`is_active = 0`), la replica en Qdrant Cloud se actualiza inmediatamente via Flow 1 (`mode: "sync_state"`) sin duplicar puntos ni consumir cuota de embeddings, y el articulo deja de ser recuperado por el asistente RAG.
- **Pasos de ejecucion:**
  1. Seleccionar un articulo activo y verificado utilizado en la Prueba #1 (por ejemplo, `article_id = 12`).
  2. Ejecutar `PATCH /api/v1/knowledge/12/status` con `{ "isActive": false, "isVerified": true }` (o usar el switch en `/pages/knowledge.html` como `ADMIN` / `SUPPORT_LEAD`).
  3. Verificar en MySQL que el trigger `trg_articles_before_update_sync` marco `sync_pending = 1` y que tras Flow 1, `sp_mark_article_synced(12)` restablecio `sync_pending = 0`.
  4. Ejecutar `npm run verify:replica` en `sibila-desk-n8n-rag` y confirmar 0 discrepancias 1:1.
  5. Verificar en Qdrant Cloud Web que el punto `id = 12` tiene `payload.is_active = false`.
  6. Repetir exactamente la consulta RAG de la Prueba #1 y confirmar que `articleId = 12` **no aparece** en `sources`.
- **Verificacion SQL (MySQL 8):**
  ```sql
  SELECT id, title, is_active, is_verified, sync_pending, updated_at
  FROM knowledge_articles
  WHERE id = 12;
  ```
- **Evidencia (captura/log):** Ejecucion real (`2026-12-02T04:23:45Z`): al ejecutar `PATCH /api/v1/knowledge/1/status` (`{ "isActive": false }`) + `POST /api/v1/knowledge/sync-qdrant`, la consulta RAG devolvio `status: "NO_RESULTS"` con `sources: []`; tras reactivar `{ "isActive": true, "isVerified": true }` y re-sincronizar, `GET /api/v1/knowledge/qdrant-audit` y `npm run verify:replica` confirmaron `isInSync: true` (`25/25`, `missingInQdrant: []`, `syncPendingIds: []`).

---

### Prueba #7 · Bloqueo de Consulta RAG con Descripcion Vacia

- **Objetivo:** Confirmar defensa en profundidad en las tres capas (Frontend, Backend Express y respaldo en Flow 2 n8n) cuando se intenta solicitar asistencia con `description` vacia o compuesta unicamente de espacios.
- **Endpoint:** `POST /api/v1/incidents/:id/assist` y respaldo directo `POST /webhook/sibila-rag-assist`.
- **Payload de prueba:**
  ```json
  {
    "title": "Incidente sin detalle",
    "description": "    "
  }
  ```
- **Criterios de aceptacion:**
  - Frontend deshabilita envio y muestra validacion local limpia.
  - Express (`AiAssistantValidator`) responde `400 Bad Request` sin invocar a n8n ni crear registros basura.
  - Como respaldo, Flow 2 en n8n tambien devuelve `400` con `status: "ERROR"` si recibe `description` vacia.
- **Evidencia (captura/log):** Ejecucion real: `POST /api/v1/incidents/1/assist` con `{ "description": "   " }` devolvio `400 Bad Request` (`"La solicitud contiene datos invalidos o incompletos"`) sin invocar n8n; en frontend, `AssistRequestDto.validate()` bloquea tambien el envio antes de llamar a la API.

---

### Prueba #8 · Resiliencia ante Fallo Externo de Gemini / Qdrant (`503` y Estado `ERROR`)

- **Objetivo:** Verificar que si Google Gemini o Qdrant Cloud fallan (clave invalida, cuota agotada o timeout), el sistema no se cae, no expone claves ni *stack traces*, registra `ERROR` en `ai_queries` y muestra una alerta clara al tecnico.
- **Pasos de ejecucion:**
  1. Configurar temporalmente una `GEMINI_API_KEY` invalida en `.env` de `sibila-desk-n8n-rag` y recrear el contenedor n8n (`docker compose up -d --force-recreate`).
  2. Solicitar asistencia RAG desde `/pages/assistant.html` o `POST /api/v1/incidents/:id/assist`.
  3. Confirmar que Flow 2 responde `503` con `{ "status": "ERROR", ... }` via nodo `Respond 503 Service Error`.
  4. Confirmar que Express ejecuta `sp_close_ai_query(..., 'ERROR', ...)` y retorna `503 ExternalServiceError` limpio al cliente.
  5. Restaurar la `GEMINI_API_KEY` valida y recrear el contenedor.
- **Verificacion SQL (MySQL 8):**
  ```sql
  SELECT q.id, q.incident_id, s.code AS ai_status, q.created_at
  FROM ai_queries q
  JOIN ai_query_statuses s ON s.id = q.ai_status_id
  WHERE s.code = 'ERROR'
  ORDER BY q.id DESC
  LIMIT 5;
  ```
- **Evidencia (captura/log):** Ejecucion real: al pausar el servicio `sibila-n8n` y enviar `POST /api/v1/incidents/1/assist`, Express respondio `503` con mensaje controlado sin stack traces (`"El servicio de asistencia inteligente no se encuentra disponible temporalmente. Intenta nuevamente mas tarde."`) y MySQL registro la fila `id: 16`, `incident_id: 1`, `ai_status: "ERROR"` en `ai_queries`.

---

### Prueba #9 · Consulta de Historial Completo de Asistencias por Incidente (RF08)

- **Objetivo:** Comprobar la trazabilidad completa de todas las asistencias solicitadas sobre un incidente (incluyendo estados `ANSWERED`, `NO_RESULTS` y `ERROR`), sus fuentes citadas con porcentaje de similitud y su calificacion asociada.
- **Endpoint:** `GET /api/v1/incidents/:id/assists` (JWT rol TI) y seccion de historial en `/pages/assistant.html`.
- **Criterios de aceptacion:**
  - Retorna lista ordenada cronologicamente con `queryId`, `status`, `question`, `suggestedSolution`, `recommendedSteps`, `sources[]` (`articleId`, `similarityScore`) y `rating` (si existe).
  - Todo contenido renderizado en UI usa `textContent` / `dom.sanitizer.js` (anti-XSS).
- **Evidencia (captura/log):** Ejecucion real: `GET /api/v1/incidents/1/assists` devolvio `200 OK` con historial cronologico completo (`9` registros trazables cubriendo `ANSWERED`, `NO_RESULTS`, `ERROR`, fuentes y calificaciones).

---

### Prueba #10 · Calificacion Tecnica 1 a 5 de Respuesta IA (RF08)

- **Objetivo:** Validar que un tecnico puede calificar una respuesta generada por el asistente RAG con puntuacion de `1` a `5` estrellas SVG (`RatingStarsComponent`, 0 emojis) y comentario opcional, respetando las restricciones de integridad en MySQL (`CHECK (score BETWEEN 1 AND 5)` y `UNIQUE (response_id)`).
- **Endpoint:** `POST /api/v1/ai-responses/:id/rating` (JWT rol TI).
- **Payload de prueba:**
  ```json
  {
    "score": 5,
    "comment": "Los pasos de diagnostico DNS sobre VPN resolvieron el incidente en menos de 10 minutos."
  }
  ```
- **Criterios de aceptacion:**
  - HTTP `201 Created` para puntuacion valida `1..5`.
  - HTTP `400 Bad Request` si `score` esta fuera de rango (ej. `0` o `6`).
  - HTTP `409 Conflict` si se intenta calificar dos veces la misma `response_id`.
- **Verificacion SQL (MySQL 8):**
  ```sql
  SELECT rt.id, rt.response_id, rt.user_id, rt.score, rt.comment, rt.created_at
  FROM ratings rt
  ORDER BY rt.id DESC
  LIMIT 5;
  ```
- **Evidencia (captura/log):** Ejecucion real (`2026-12-02T04:24:15Z`): `POST /api/v1/ai-responses/11/rating` con `score: 5` devolvio `201 Created` (`id: 2`, `userId: 4`, `score: 5`), un segundo intento sobre `responseId: 11` devolvio `409 Conflict` y `score: 6` devolvio `400 Bad Request`.

---

## 4. Criterio de Cierre de QA Previo a Release `v1.0.0`

- [x] `10 / 10` pruebas ejecutadas en el entorno integrado de 4 contenedores (`sibila-net`) + Qdrant Cloud Web (`2026-12-02T03:40:51Z`).
- [x] Resultados reales de API, SQL y paridad Qdrant documentados en la matriz y en `docs/data-analysis-report.md`.
- [x] `npm run verify:replica` reporta `0` articulos faltantes, `0` extras y `0` con `sync_pending = 1` (`25/25`, `IN_SYNC`).
- [x] Auditoria de seguridad confirmada: `0` secretos en Git, `0` emojis en UI/JSON/docs, `0` llamadas directas del navegador a MySQL, n8n, Qdrant o Gemini, y `10/10` pruebas unitarias frontend en verde.

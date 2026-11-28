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

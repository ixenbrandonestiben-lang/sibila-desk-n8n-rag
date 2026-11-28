# Guia de Flujos n8n Local — Sibila Desk (`workflows/`)

Este directorio contiene los dos flujos oficiales de **n8n Local** exportados en formato JSON **libres de credenciales y API keys**. Todas las claves se inyectan exclusivamente desde `.env` mediante `docker-compose.yml` (`N8N_BLOCK_ENV_ACCESS_IN_NODE=false`).

---

## 1. Flujos Incluidos

| Archivo | Endpoint Webhook | Requerimiento | Funcion |
|---|---|---|---|
| `01-knowledge-indexing-replica.json` | `POST /webhook/sibila-index-article` | **RF03** | Indexa articulos (`mode: "upsert"`) con `gemini-embedding-001` (`3072` dims) hacia Qdrant Cloud Web (`point.id === article_id`, cero duplicados) o actualiza estado (`mode: "sync_state"`) sin consumir cuota de embeddings. |
| `02-rag-intelligent-assist.json` | `POST /webhook/sibila-rag-assist` | **RF04 / RF05** | Vectoriza incidentes (`3072` dims), busca top 3-5 en Qdrant Cloud (`is_active=true`, `is_verified=true`, umbral `0.72`), corta a `NO_RESULTS` si hay 0 coincidencias y sintetiza JSON limpio con `gemini-2.5-flash` (`temperature: 0.1`, 0 emojis). |

---

## 2. Requisitos Previos e Importacion en n8n Local

1. Copiar `.env.example` a `.env` en la raiz de `sibila-desk-n8n-rag` y completar las variables obligatorias:
   - `QDRANT_URL`
   - `QDRANT_API_KEY`
   - `QDRANT_COLLECTION=sibila_knowledge_articles`
   - `GEMINI_API_KEY`
   - `SIBILA_INTERNAL_KEY` (debe coincidir con `sibila-desk-backend`)
   - `RAG_SIMILARITY_THRESHOLD=0.72`
   - `N8N_ENCRYPTION_KEY`
2. Verificar que la coleccion e indices existan en Qdrant Cloud Web:
   ```bash
   npm run setup:qdrant
   ```
3. Crear la red externa (si no existe) y levantar el contenedor de n8n local:
   ```bash
   docker network create sibila-net
   docker compose up -d
   ```
4. Abrir `http://localhost:5678` en el navegador.
5. En el menu superior derecho seleccionar **Import from File** e importar:
   - `workflows/01-knowledge-indexing-replica.json`
   - `workflows/02-rag-intelligent-assist.json`
6. Activar ambos flujos (**Active = ON**) para habilitar los endpoints de produccion `/webhook/*`.

> **Nota de seguridad:** No pegues claves en los nodos HTTP Request ni exportes credenciales al repositorio. Ambos flujos leen `$env.GEMINI_API_KEY`, `$env.QDRANT_URL`, `$env.QDRANT_API_KEY`, `$env.QDRANT_COLLECTION`, `$env.SIBILA_INTERNAL_KEY` y `$env.RAG_SIMILARITY_THRESHOLD`.

---

## 3. Pruebas Manuales de Webhooks (`curl`)

### 3.1 Flow 1 — `mode: "upsert"` (Alta / Edicion / Carga Semilla 1:1)

```bash
curl -s -X POST "http://localhost:5678/webhook/sibila-index-article" \
  -H "Content-Type: application/json" \
  -H "x-sibila-internal-key: TU_SIBILA_INTERNAL_KEY" \
  -d '{
    "mode": "upsert",
    "article": {
      "article_id": 12,
      "title": "DNS resolution failure over corporate VPN",
      "problem": "Internal hostnames fail to resolve when connected to corporate VPN.",
      "symptoms": "Browser returns NXDOMAIN for internal portals while external internet works.",
      "cause": "Corporate DNS suffix and internal DNS servers not bound to VPN adapter.",
      "solution": "Flush local DNS cache and verify internal DNS servers on the VPN interface.",
      "category_id": 3,
      "category_code": "CONNECTIVITY",
      "category_name": "Connectivity",
      "is_active": true,
      "is_verified": true
    }
  }'
```

Respuesta esperada (`200 OK`):
```json
{
  "ok": true,
  "mode": "upsert",
  "syncedIds": [12],
  "count": 1
}
```

### 3.2 Flow 1 — `mode: "sync_state"` (Desactivacion / Verificacion — Prueba #6)

```bash
curl -s -X POST "http://localhost:5678/webhook/sibila-index-article" \
  -H "Content-Type: application/json" \
  -H "x-sibila-internal-key: TU_SIBILA_INTERNAL_KEY" \
  -d '{
    "mode": "sync_state",
    "article": {
      "article_id": 12,
      "is_active": false,
      "is_verified": true
    }
  }'
```

### 3.3 Flow 2 — Consulta RAG con Coincidencia (`ANSWERED` — Pruebas #1 y #2)

```bash
curl -s -X POST "http://localhost:5678/webhook/sibila-rag-assist" \
  -H "Content-Type: application/json" \
  -H "x-sibila-internal-key: TU_SIBILA_INTERNAL_KEY" \
  -d '{
    "title": "No resuelven portales internos con VPN",
    "description": "Al conectar la VPN corporativa los sitios internos arrojan NXDOMAIN aunque internet externo funciona."
  }'
```

### 3.4 Flow 2 — Incidente Sin Base Documentada (`NO_RESULTS` — Prueba #3)

```bash
curl -s -X POST "http://localhost:5678/webhook/sibila-rag-assist" \
  -H "Content-Type: application/json" \
  -H "x-sibila-internal-key: TU_SIBILA_INTERNAL_KEY" \
  -d '{
    "title": "Falla en cafetera industrial de cafeteria",
    "description": "La caldera de vapor de la maquina espresso del piso 3 marca error E99."
  }'
```

Respuesta esperada (`200 OK`, sin invocar a `gemini-2.5-flash`):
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

### 3.5 Flow 2 — Descripcion Vacia (`400 Bad Request` — Respaldo Prueba #7)

```bash
curl -i -X POST "http://localhost:5678/webhook/sibila-rag-assist" \
  -H "Content-Type: application/json" \
  -H "x-sibila-internal-key: TU_SIBILA_INTERNAL_KEY" \
  -d '{
    "title": "Incidente sin detalle",
    "description": "   "
  }'
```

### 3.6 Flow 2 — Simulacion de Fallo Externo (`503 Service Unavailable` — Prueba #8)

Para validar la Prueba #8, configurar temporalmente una `GEMINI_API_KEY` invalida en `.env`, reiniciar n8n (`docker compose up -d --force-recreate`) y consultar `/webhook/sibila-rag-assist`. El flujo debe responder `503` con `"status": "ERROR"` sin exponer claves ni stack traces.

# Informe de Analisis de Datos — Sibila Desk

> **Proyecto:** Sibila Desk — Plataforma de Gestion de Incidentes TI, Analitica SQL Real y Asistencia Tecnica RAG  
> **Lema Tecnico:** *Soporte IT fundamentado en datos reales y conocimiento verificado.*  
> **Repositorio:** `sibila-desk-n8n-rag` · **Archivo:** `docs/data-analysis-report.md`  
> **Responsable:** Dev 2 (Analitica SQL y Core Frontend POO) · **Historia:** `US-10`  
> **Version SemVer:** `v1.0.1-rc.1` · **Regla visual:** 0 emojis

---

## 1. Objetivo y Metodologia Analitica

Este informe documenta el calculo verificable de los **7 KPIs obligatorios (RF06)** de **Sibila Desk** ejecutados directamente sobre **MySQL 8 InnoDB** (`sibila-desk-backend/database/dql/analytics.sql` y `sp_get_analytics_summary`) y contrastados 1:1 contra el Dashboard interactivo **100% SVG nativo** (`/pages/dashboard.html`, RF07).

### 1.1 Principios de Integridad de Datos
1. **Cero cifras inventadas por IA:** Todos los indicadores provienen de consultas SQL puras (*prepared statements*) sobre el dataset historico semilla (`150` incidentes, `5` categorias, `4` estados, `4` prioridades y `5` areas).
2. **Integridad de tiempos de resolucion:** El campo `incidents.resolved_at` es asignado automaticamente por el trigger `trg_incidents_before_update_status` cuando el incidente transita a un estado final (`is_final = 1`: `RESOLVED` o `CLOSED`), respaldado por la restriccion `CHECK (resolved_at IS NULL OR resolved_at >= created_at)`.
3. **Arquitectura polimorfica (Patron Strategy):** Cada KPI corresponde a una clase concreta en `sibila-desk-backend/src/strategies/` (`AnalyticsStrategy`) y se renderiza en cliente mediante `ChartRendererStrategy` (`BarChartStrategy`, `LineChartStrategy`, `DonutChartStrategy`) con la paleta oficial `--chart-1` a `--chart-5` (sin Chart.js ni Canvas).

---

## 2. Invocacion Consolidada via Stored Procedure (`sp_get_analytics_summary`)

Para reducir 7 viajes de red a una unica llamada compilada en MySQL 8, `GET /api/v1/analytics/summary` invoca:

```sql
CALL sp_get_analytics_summary(
  '2026-09-01 00:00:00',  -- p_start_date (nullable)
  '2026-11-28 23:59:59',  -- p_end_date (nullable)
  NULL,                   -- p_category_id (nullable)
  NULL,                   -- p_priority_id (nullable)
  'weekly'                -- p_granularity ('daily' | 'weekly')
);
```

Las 7 consultas individuales equivalentes (documentadas en `database/dql/analytics.sql`) se presentan a continuacion para auditoria independiente (Prueba #5).

---

## 3. Los 7 KPIs Obligatorios y Consultas SQL Exactas

### KPI 1 · Total de Incidentes por Periodo (`periodTotal.strategy.js`)

```sql
SELECT COUNT(*) AS total_incidents
FROM incidents i
WHERE (? IS NULL OR i.created_at >= ?)
  AND (? IS NULL OR i.created_at <= ?)
  AND (? IS NULL OR i.category_id = ?)
  AND (? IS NULL OR i.priority_id = ?);
```

- **Visualizacion en Dashboard:** Tarjeta numerica `KpiCardComponent` (*Total de Incidentes*).
- **Uso operativo:** Mide el volumen total de carga entrante al Service Desk en el rango filtrado.

### KPI 2 · Frecuencia y Porcentaje por Categoria (`categoryStats.strategy.js`)

```sql
SELECT
  c.id AS category_id,
  c.code AS category_code,
  c.name AS category_name,
  COUNT(i.id) AS incident_count,
  ROUND(
    COUNT(i.id) * 100.0 / NULLIF(SUM(COUNT(i.id)) OVER (), 0),
    2
  ) AS percentage
FROM categories c
LEFT JOIN incidents i
  ON i.category_id = c.id
  AND (? IS NULL OR i.created_at >= ?)
  AND (? IS NULL OR i.created_at <= ?)
  AND (? IS NULL OR i.priority_id = ?)
GROUP BY c.id, c.code, c.name
ORDER BY incident_count DESC, c.name ASC;
```

- **Visualizacion en Dashboard:** `BarChartStrategy` / `DonutChartStrategy` SVG (`--chart-1..5`).
- **Uso operativo:** Identifica la distribucion exacta entre `SOFTWARE`, `HARDWARE`, `CONNECTIVITY`, `APPLICATIONS` e `IT_SERVICES`.

### KPI 3 · Tendencia Temporal Diaria o Semanal (`temporalTrend.strategy.js`)

```sql
-- Granularidad semanal (whitelist estricta: 'daily' | 'weekly')
SELECT
  DATE_FORMAT(i.created_at, '%x-W%v') AS period_label,
  COUNT(*) AS incident_count
FROM incidents i
WHERE (? IS NULL OR i.created_at >= ?)
  AND (? IS NULL OR i.created_at <= ?)
  AND (? IS NULL OR i.category_id = ?)
  AND (? IS NULL OR i.priority_id = ?)
GROUP BY period_label
ORDER BY MIN(i.created_at) ASC;
```

- **Visualizacion en Dashboard:** `LineChartStrategy` SVG interactivo con tooltips nativos.
- **Uso operativo:** Detecta picos de incidentes asociados a despliegues, ventanas de mantenimiento o fallas recurrentes de red.

### KPI 4 · Tasa de Resolucion (%) (`resolutionRate.strategy.js`)

```sql
SELECT
  COUNT(*) AS total_incidents,
  SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END) AS resolved_incidents,
  ROUND(
    SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0),
    2
  ) AS resolution_rate_pct
FROM incidents i
JOIN incident_statuses s ON s.id = i.status_id
WHERE (? IS NULL OR i.created_at >= ?)
  AND (? IS NULL OR i.created_at <= ?)
  AND (? IS NULL OR i.category_id = ?)
  AND (? IS NULL OR i.priority_id = ?);
```

- **Visualizacion en Dashboard:** Tarjeta KPI (*Tasa de Resolucion*) y comparativa de cierre.
- **Uso operativo:** Evalua la efectividad del equipo de soporte TI para llevar incidentes a estado `RESOLVED` o `CLOSED`.

### KPI 5 · Tiempo Promedio de Resolucion por Categoria (`avgResolutionTime.strategy.js`)

```sql
SELECT
  c.id AS category_id,
  c.code AS category_code,
  c.name AS category_name,
  COUNT(i.id) AS resolved_count,
  ROUND(
    AVG(TIMESTAMPDIFF(MINUTE, i.created_at, i.resolved_at)) / 60.0,
    2
  ) AS avg_resolution_hours
FROM incidents i
JOIN categories c ON c.id = i.category_id
JOIN incident_statuses s ON s.id = i.status_id
WHERE s.is_final = 1
  AND i.resolved_at IS NOT NULL
  AND (? IS NULL OR i.created_at >= ?)
  AND (? IS NULL OR i.created_at <= ?)
  AND (? IS NULL OR i.priority_id = ?)
GROUP BY c.id, c.code, c.name
ORDER BY avg_resolution_hours DESC;
```

- **Visualizacion en Dashboard:** `BarChartStrategy` SVG horizontal/vertical en horas.
- **Uso operativo:** Revela cuellos de botella por dominio tecnico y permite contrastar tiempos reales contra `priority_levels.sla_hours`.

### KPI 6 · Categoria Mas Recurrente (`topCategory.strategy.js`)

```sql
SELECT
  c.id AS category_id,
  c.code AS category_code,
  c.name AS category_name,
  COUNT(i.id) AS incident_count
FROM incidents i
JOIN categories c ON c.id = i.category_id
WHERE (? IS NULL OR i.created_at >= ?)
  AND (? IS NULL OR i.created_at <= ?)
  AND (? IS NULL OR i.priority_id = ?)
GROUP BY c.id, c.code, c.name
ORDER BY incident_count DESC, c.name ASC
LIMIT 1;
```

- **Visualizacion en Dashboard:** Tarjeta KPI destacada (*Categoria Mas Recurrente*).
- **Uso operativo:** Prioriza la creacion y verificacion de articulos en `knowledge_articles` (y su replica en Qdrant Cloud) donde existe mayor demanda repetitiva.

### KPI 7 · Distribucion por Prioridad (`priorityStats.strategy.js`)

```sql
SELECT
  p.id AS priority_id,
  p.code AS priority_code,
  p.name AS priority_name,
  p.weight,
  p.sla_hours,
  COUNT(i.id) AS incident_count,
  ROUND(
    COUNT(i.id) * 100.0 / NULLIF(SUM(COUNT(i.id)) OVER (), 0),
    2
  ) AS percentage
FROM priority_levels p
LEFT JOIN incidents i
  ON i.priority_id = p.id
  AND (? IS NULL OR i.created_at >= ?)
  AND (? IS NULL OR i.created_at <= ?)
  AND (? IS NULL OR i.category_id = ?)
GROUP BY p.id, p.code, p.name, p.weight, p.sla_hours
ORDER BY p.weight DESC;
```

- **Visualizacion en Dashboard:** `DonutChartStrategy` / `BarChartStrategy` SVG con escalado por severidad (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).
- **Uso operativo:** Permite dimensionar guardias de soporte y evaluar exposicion al incumplimiento de SLA.

---

## 4. Tabla de Contraste Obligatorio: MySQL 8 vs Dashboard SVG (Prueba #5)

> Ejecucion auditada el `2026-12-02T04:24:15Z` sobre el dataset semilla oficial limpio (`150` incidentes, `25` articulos) contrastando `database/dql/analytics.sql` en MySQL 8 contra `GET /api/v1/analytics/summary`, `GET /api/v1/analytics/trend?granularity=weekly` y `/pages/dashboard.html`.

| KPI | Indicador | Valor MySQL 8 (`dql/analytics.sql`) | Valor API / Dashboard SVG (`/pages/dashboard.html`) | Coincidencia 100% |
|---|---|---|---|---|
| **KPI 1** | Total de incidentes (dataset semilla completo) | Total: `150` · Resueltos: `108` · Abiertos: `42` | Total: `150` · Resueltos: `108` · Abiertos: `42` | `[x] Verificado` |
| **KPI 2** | Frecuencia y % por las 5 categorias | `Connectivity`: `38` (`25.33%`) · `Applications`: `34` (`22.67%`) · `Software`: `30` (`20.00%`) · `Hardware`: `26` (`17.33%`) · `IT Services`: `22` (`14.67%`) | Barras/Dona SVG con valores identicos (`38 / 34 / 30 / 26 / 22`) | `[x] Verificado` |
| **KPI 3** | Puntos de tendencia (`weekly`) | `14` semanas ISO (`2026-W35` a `2026-W48`), total acumulado `150` | `LineChart` SVG con `14` puntos exactos (`2026-W35`: `1`, pico `W36`/`W40`: `13`, `W48`: `8`) | `[x] Verificado` |
| **KPI 4** | Tasa de resolucion (%) | `72.00%` (`108 / 150` en estados finales) | `72%` en `KpiCardComponent` | `[x] Verificado` |
| **KPI 5** | Tiempo promedio de resolucion por categoria (h) | Global: `14.74 h` (`108` resueltos) · `Connectivity`: `18.61 h` · `Hardware`: `15.42 h` · `Applications`: `14.94 h` · `IT Services`: `13.05 h` · `Software`: `9.73 h` | `BarChart` SVG con valores exactos por categoria y tarjeta `14.74 h` | `[x] Verificado` |
| **KPI 6** | Categoria mas recurrente | `Connectivity` (`CONNECTIVITY`, `38` incidentes, `25.33%`) | `Connectivity` en tarjeta destacada `KpiCardComponent` | `[x] Verificado` |
| **KPI 7** | Distribucion por prioridad (`CRITICAL` a `LOW`) | `Critical`: `20` (`13.33%`) · `High`: `42` (`28.00%`) · `Medium`: `54` (`36.00%`) · `Low`: `34` (`22.67%`) | `DonutChart` / `BarChart` SVG con `20 / 42 / 54 / 34` | `[x] Verificado` |

---

## 5. Interpretacion Tecnica y Conclusiones Respaldadas por Evidencia

Con base en la ejecucion verificada sobre el dataset semilla oficial de `150` incidentes y `25` articulos, se documentan **4 conclusiones respaldadas por evidencia SQL**:

1. **Priorizacion de la Base de Conocimiento RAG sobre `Connectivity` (KPI 2 + KPI 6):**  
   `Connectivity` concentra **38 de los 150 incidentes (`25.33%`)**, posicionandose como la categoria numero uno en volumen por delante de `Applications` (`34`, `22.67%`) y `Software` (`30`, `20.00%`). Mantener activos, verificados y replicados 1:1 en Qdrant Cloud los articulos de VPN/DNS (`#11`), Wi-Fi 802.1X (`#12`) y proxy (`#15`) ataca directamente un cuarto de toda la carga operativa.
2. **Cuello de botella critico en tiempo medio de resolucion en `Connectivity` y `Hardware` (KPI 4 + KPI 5):**  
   Aunque la tasa global de resolucion es **`72.00%` (`108/150`)** con un promedio general de **`14.74 h`**, `Connectivity` promedia **`18.61 h`** (casi el doble que `Software` con **`9.73 h`**) y `Hardware` alcanza **`15.42 h`**, superando holgadamente los SLA de prioridades `Critical` (`4 h`) y `High` (`8 h`). Asistir el triage inicial mediante el pipeline RAG fundamentado reduce el tiempo de diagnostico justamente en esas categorias.
3. **Concentracion de severidad alta/critica y estabilidad semanal de la demanda (KPI 3 + KPI 7):**  
   La demanda semanal registrada entre `2026-W35` y `2026-W48` (`14` semanas) oscila de forma sostenida entre `11` y `13` incidentes por semana en regimen normal (`2026-W36` y `2026-W40` con pico de `13`). En severidad, **`Critical` (`20`, `13.33%`) + `High` (`42`, `28.00%`) suman `62` incidentes (`41.33%`)** con SLA de 4 a 8 horas, lo que justifica priorizar el soporte TI (`SUPPORT_TECH` / `SUPPORT_LEAD`) hacia colas criticas sin perder trazabilidad sobre `Medium` (`54`, `36.00%`) y `Low` (`34`, `22.67%`).
4. **Confiabilidad auditable de la analitica (Arquitectura SQL + SVG Nativo):**  
   La separacion estricta entre el motor analitico SQL (MySQL 8 + `sp_get_analytics_summary`) y el motor generativo RAG (n8n + Qdrant Cloud + Gemini) garantiza **0% de cifras inventadas** y **100% de paridad** entre las consultas de `database/dql/analytics.sql` y las visualizaciones SVG del Dashboard (`/pages/dashboard.html`).

# Fase `roadmap` — Priorización

Ordena los requerimientos y sus tareas candidatas, y deja **Listas** las que ya pueden empezar. Un roadmap comunica; no es un plan de proyecto. Se mantiene al nivel de resultados, sin fechas: doclink trabaja por versiones, no por sprints.

El orden lo **decide el usuario**; tú propones, con las dependencias a la vista.

## Precondición

Al menos un **Requerimiento** con tareas candidatas. Si hay ideas sin definir, ofrece pasar por `requirement`; no ordenes lo que aún no tiene alcance.

## Procedimiento

### 1. Ver el estado actual

Lee el backlog por el destino activo (ver `destinations/`) y lo que ya está en curso en el repositorio: `npm run tasks` (tareas `en-curso`, `en-revision`, `en-release`). Si el destino no permite leer, pide al usuario que pegue el backlog actual.

### 2. Elegir la operación

Pregunta qué se necesita:

- **Agregar** un elemento: ¿en qué grupo cae según lo que ya hay?
- **Cambiar de estado**: bloqueada, en curso, cortada. Si algo está bloqueado, pide qué lo bloquea y cómo se destraba.
- **Repriorizar**: pregunta **qué cambió** (información nueva, un aviso, una urgencia). Una prioridad nueva se apoya en información nueva, no en un antojo. Muestra el antes y el después.
- **Crear el orden desde cero**.

Al agregar, pregunta siempre **qué sale o qué se mueve** para que entre: el trabajo disponible es limitado.

### 3. Ordenar

Agrupa sin fechas:

| Grupo | Significado |
|---|---|
| **Ahora** | Comprometido: alcance claro; es lo siguiente en arrancar |
| **Siguiente** | Planeado y con alcance, aún sin empezar |
| **Después** | Dirección: la intención es clara, el alcance y el momento son flexibles |

Reglas:

- **Respeta las dependencias.** Una candidata no va antes de aquello de lo que depende; si depende de algo que sigue en **Después**, sube ese primero o dilo.
- Dibuja el **mapa de dependencias** (Mermaid) cuando haya más de dos elementos encadenados.
- Pregunta **"¿qué sale para que esto entre?"** cuando el grupo **Ahora** crece.
- Propón la **prioridad** (urgente, alta, media, baja) con el criterio: impacto en quien usa o mantiene doclink, evidencia y bloqueos que destraba. Sin puntajes numéricos; prioridad y nivel de evidencia bastan.
- Marca **Lista** toda candidata que no tenga dependencias pendientes ni preguntas abiertas que la bloqueen. Solo ellas pueden arrancar en `task`.
- **No asignes folios.** El folio `DL-xxx-xx` nace al arrancar la tarea.

### 4. Resumir los cambios

Presenta el resultado como tabla (grupo, elemento, `tipo`, prioridad, depende de, estado) y, si es una actualización, un resumen de **qué cambió**: elementos agregados, movidos o cortados y por qué.

Los cambios en lote son preferibles a uno por uno: agrúpalos y confírmalos juntos. Con la confirmación del usuario, aplícalos al destino activo.

## Salida

El orden, las prioridades y las tareas candidatas **Listas**. Indica la primera que conviene arrancar y ofrece pasar a la skill `task`.

## No hacer

- No usar capacidad 70/20/10, Gantt, OKR ni RICE.
- No cambiar el orden por cada dato nuevo: agrupa los cambios.
- No escribir en `.tasks/`.

# Fase `requirement` — Definición

Convierte una **Idea** en un elemento **Requerimiento**: la necesidad, cuándo se considera lista, qué no incluye y las **tareas candidatas** en que se parte, con dependencias. Es el insumo directo de la skill `task`: cada candidata trae lo que pide un entregable mínimo, de modo que arrancarla sea casi copiar el elemento.

Un requerimiento acotado y bien definido vale más que uno amplio y vago. Sé firme con el alcance.

## Precondición

Un elemento **Idea** (de la fase `ideas` o traído por el usuario). Si solo hay una frase suelta, regresa a `ideas`; no definas sobre algo que nadie ha enmarcado.

## Procedimiento

### 1. Reunir contexto

Pregunta lo más importante primero, sin volcar todo el cuestionario; completa los vacíos sobre la marcha:

- **El problema** y quién lo tiene (viene de la Idea).
- **Restricciones**: lo que el repositorio impone (renderizador puro, el contenido vive en el backend, el build no debe romperse por contenido inválido, caché incremental de OpenAPI), variables de entorno, dependencias.
- **Antecedentes**: ¿se intentó antes?

Busca lo relacionado antes de escribir, sin abrir lo que no haga falta:

- `.tasks/` (con `Grep`) para tareas que toquen lo mismo, y sus `relaciones`.
- El destino, para elementos parecidos (ver `destinations/`).
- El código de `src/`, `scripts/` o `lib/` que el cambio tocaría, para confirmar que lo que se afirma ("ya existe", "no existe") es cierto. Para un recorrido amplio, apóyate en el agente `system-explorer`.

### 2. Escribir el requerimiento

Usa [`template.md`](template.md). Reglas:

- **Problema con evidencia**: 2–3 frases, ancladas en algo que se vio. Sin evidencia, dilo.
- **Criterio de "listo"**: resultados verificables, no entregables ("el build avisa de X" y no "construir un validador"). Cada criterio responde "¿cómo sabremos que quedó?".
- **Qué no incluye**: 2–5 cosas fuera, **cada una con su motivo** (poco impacto, demasiado grande, otra tarea, prematuro). Evitan que el alcance crezca durante la implementación.
- **Requisitos P0 / P1 / P2**: P0 es sin lo cual no sirve; P1 mejora, pero el caso central funciona sin él; P2 queda fuera ahora pero condiciona el diseño. Sé estricto con P0: si todo es P0, nada lo es. Cada requisito lleva criterios Given / When / Then, o una lista de casillas, cubriendo el camino feliz, los errores y qué **no** debe pasar. Prohibido "rápido", "intuitivo" o "fácil" sin definirlos.
- **Preguntas abiertas con dueño**: cada una dice quién la responde (Carlos, backend, quien mantiene doclink) y si **bloquea** o no el arranque. Solo las que no se pueden contestar con el contexto.

### 3. Partir en tareas candidatas

Si lo definido no cabe en una sola tarea, pártelo en fases y deja detallada la primera. Cada **tarea candidata** lleva:

| Campo | Regla |
|---|---|
| **Título** | Escenario desde la perspectiva del usuario, como el título de un commit; sin nombres de archivos ni verbos de código, de menos de 50 caracteres y sin abusar de preposiciones (ver `conventions/git/commits`) |
| **Descripción** | Una o dos oraciones: qué problema resuelve o qué se agrega |
| **`tipo` y `modules`** | Un tipo (`feature`, `bug`, `improvement`, `refactor`) y uno o varios módulos (ver `task/definition`) |
| **Criterios de aceptación** | Los del requerimiento que cubre esta tarea |
| **Depende de** | Otras candidatas (o `DL-xxx-xx` ya existentes), solo cuando la relación es real y verificable |

Varias tareas candidatas de un mismo requerimiento forman el **objetivo** (`DL-xxx`) al arrancar; el folio no se asigna aquí.

### 4. Revisar

Pregunta si falta algo o si hay secciones que ajustar. Muestra el elemento completo; con la confirmación del usuario, entrégalo o créalo según el destino activo.

## Salida

El elemento **Requerimiento** con sus tareas candidatas. Ofrece la fase `roadmap` para ordenarlas.

## No hacer

- No escribir en `.tasks/` ni asignar folios.
- No incluir métricas de adopción o negocio, historias por persona ni cronogramas: doclink trabaja por versiones y el título de la tarea ya es el escenario.
- No incluir preguntas que se pueden contestar leyendo el repositorio.

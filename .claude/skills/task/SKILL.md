---
name: task
description: Gestiona el flujo completo de una tarea de desarrollo de doclink (folio DL-xxx-xx) por fases con dependencia entre ellas — analysis (opcional), scope (opcional), implementation, use-cases. Invocar cuando el usuario mencione trabajar sobre un folio de tarea (DL-xxx-xx) o escriba /task, con o sin argumentos.
---

# task — Orquestador del flujo de tareas

Gestiona tareas de desarrollo a través de hasta 4 fases (`analysis` y `scope` son opcionales), cada una con su propio archivo de instrucciones dentro de esta misma carpeta. El **requerimiento** de la tarea es la sección *Intención* de su entregable `.tasks/DL-xxx/DL-xxx-xx.md`.

| # | Fase | Archivo de instrucciones | Produce |
|---|---|---|---|
| 0 | `requirement` | — (el entregable) | `.tasks/DL-xxx/DL-xxx-xx.md` con metadatos e intención |
| 1 | `analysis` *(opcional)* | `analysis/SKILL.md` | `NN-analysis.md` en `.work/DL-xxx-xx/` |
| 2 | `scope` *(opcional)* | `scope/SKILL.md` | `NN-scope.md` en `.work/DL-xxx-xx/` |
| 3 | `implementation` | `implementation/SKILL.md` | código y pruebas, coordinando a los agentes `developer` y `tester`; un commit por incremento aprobado; al final completa el entregable |
| 4 | `use-cases` | `use-cases/SKILL.md` | `NN-use-cases.md` en `.work/DL-xxx-xx/`, ejecutable con el agente `use-case-runner` |

Los archivos de instrucciones **no son skills independientes** — no se invocan con la herramienta Skill. Se leen directamente con Read cuando este dispatcher determina la fase a ejecutar. Los nombres de fase de la tabla son también los valores válidos de `$ARGUMENTS`.

---

## Área de trabajo

| Dónde | Qué guarda |
|---|---|
| `.tasks/DL-xxx/DL-xxx.md` | El objetivo: lo que se quiere lograr (versionado) |
| `.tasks/DL-xxx/DL-xxx-xx.md` | El entregable de la tarea: intención, qué quedó y decisiones (versionado) |
| `.work/DL-xxx-xx/NN-<documento>.md` | Documentos temporales de trabajo, ignorados por git; el usuario los sube a Drive |

El formato está en [`definition/SKILL.md`](definition/SKILL.md): léelo con Read antes de crear o editar un archivo de `.tasks/`. No hay comandos que lo validen; revisa tú los campos.

**Si `.tasks/` no existe en esta copia**, omite los pasos de registro y entrega los documentos en la conversación. Avísalo una sola vez al empezar.

---

## PASO 1 — Resolver contexto y argumentos

El **contexto de tarea activa** (el folio `DL-xxx-xx`) vive en la memoria de la conversación — no hay archivo de estado. Si la sesión es nueva o nunca se fijó, no hay contexto. Como pista, la rama actual se llama igual que el folio (`git rev-parse --abbrev-ref HEAD`): si es `DL-xxx-xx`, propónlo como tarea activa.

Analiza `$ARGUMENTS` y clasifícalo:

- **Vacío** → si no hay contexto activo, ve a **PREGUNTA 1**. Si ya hay contexto, ve a **PREGUNTA 2**.
- **Un folio de tarea válido** (patrón `DL-xxx-xx`; existe en `.tasks/` o el usuario indica que es nuevo) y nada más → fija ese folio como contexto activo y ve a **PREGUNTA 2**.
- **Un folio de objetivo** (`DL-xxx`) → no es una tarea: lista los entregables de su carpeta y pide elegir uno o iniciar uno nuevo dentro.
- **Una fase conocida** (`analysis`, `scope`, `implementation`, `use-cases`) y nada más:
  - Con contexto activo → ejecútala (lee el archivo de la tabla y sigue sus instrucciones).
  - Sin contexto → ve a **PREGUNTA 1** primero; al resolverse, ejecuta la fase pedida (sin pasar por PREGUNTA 2).
- **Fase + folio combinados** (ej. `scope DL-029-02`) → fija el contexto a ese folio y ejecuta la fase sin preguntas.
- **Cualquier otra cosa** (texto libre) → trátalo como una instrucción para la tarea activa, o pide primero con qué tarea se relaciona.

---

## PREGUNTA 1 — "¿Con qué tarea trabajaremos?"

Se dispara solo si no hay contexto activo. Construir con `AskUserQuestion`:

1. Ofrece como máximo 3 tareas: las de las issues `In Progress` de Linear si el MCP está conectado; si no, los entregables más recientes de `.tasks/`. Cada opción lleva el folio y su `titulo`. Cualquier otra se indica escribiendo su folio en "Other".
2. Agrega una opción fija: **"Iniciar nueva tarea"**.

**Al elegir una tarea existente:** fija el contexto a ese folio y continúa con **PREGUNTA 2**.

**Al elegir "Iniciar nueva tarea":**
1. Pide la necesidad (o toma la issue de Linear que indique el usuario): qué debe poder hacer alguien que hoy no puede.
2. Define dónde va: una tarea de un objetivo existente es el siguiente `DL-xxx-xx` libre dentro de él; si es un objetivo nuevo, toma el siguiente `DL-xxx` libre (ver `definition`) y crea su primera tarea `DL-xxx-01`. **Nunca reutilices un folio.**
3. Crea los archivos según `definition` y la plantilla del entregable: el `DL-xxx.md` si el objetivo es nuevo, y el `DL-xxx-xx.md` con `titulo`, `tipo`, `modules`, `relaciones` reales y la *Intención*.
4. Crea la rama con `git switch -c DL-xxx-xx origin/release` (previo `git fetch origin`), según `conventions/git/branches`. Si el usuario ya está en ella, no la recrees.
5. Fija el contexto y continúa con **PREGUNTA 2**.

---

## PREGUNTA 2 — "¿Qué quieres hacer?"

Se dispara solo si ya hay contexto activo. Antes de preguntar, mira el estado real: ¿el entregable tiene intención clara? ¿Hay `NN-analysis.md`, `NN-scope.md` o `NN-use-cases.md` en `.work/<folio>/`? ¿Hay commits del folio en la rama (`git log origin/release..HEAD`) o trabajo sin commitear?

Con `AskUserQuestion`, ofrece como máximo 4 opciones explícitas. No fuerces todas las fases: prioriza la que corresponde. Ni `analysis` ni `scope` son obligatorios: una tarea pequeña puede ir directo a `implementation`.

---

## Ejecutar una fase

Lee con Read el archivo de la tabla y sigue sus instrucciones, incluida su precondición. Si falla, detente e informa qué falta y dónde. Los documentos que produzca una fase se guardan en `.work/<folio>/` con el siguiente número libre (`01-`, `02-`…: orden de creación, no de fase). Si `.work/` no existe, créalo.

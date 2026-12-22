# Registro de tareas

Formato de lo que vive en `.tasks/`: **un entregable por tarea**, para que cualquiera que vea un cambio entienda qué se hizo y con qué intención. No guarda estado, commits ni PR (eso vive en Linear y en git) y no hay comandos que lo validen. Lo leen el dispatcher `task` y sus fases antes de crear o editar un archivo.

`.tasks/` **se versiona**. Los documentos de trabajo (análisis, alcance, casos de uso, informes) **no** van aquí: van en `.work/` (ver *Documentos de trabajo*).

## Estructura

Objetivo → tarea. Cada objetivo es una carpeta con su folio; dentro están su archivo y el entregable de cada tarea:

```
.tasks/
└── DL-030/
    ├── DL-030.md       objetivo: lo que se quiere lograr
    ├── DL-030-01.md    entregable de la tarea
    └── DL-030-02.md
```

| Nivel | Folio | Cómo se asigna |
|---|---|---|
| Objetivo | `DL-xxx` | El siguiente número libre entre las carpetas de `.tasks/` y los proyectos de Linear (`DL-xxx · título`) |
| Tarea | `DL-xxx-xx` | El siguiente libre **dentro de su objetivo** |

Antes de usar un folio comprueba que no exista ya en las ramas remotas ni en Linear. Un folio nunca se reutiliza. El folio de la tarea nombra la rama y abre el título del commit (`DL-029-02 Escenario…`).

## Entregable (`DL-xxx-xx.md`)

Usa [`../deliverable-template.md`](../deliverable-template.md). Los metadatos van en un bloque YAML al inicio y debajo el contenido:

| Campo | Obligatorio | Valores |
|---|---|---|
| `titulo` | sí | Escenario desde la perspectiva del usuario, como el título de un commit: **menos de 50 caracteres** y sin abusar de preposiciones (ver `conventions/git/commits`, "El título") |
| `tipo` | sí | Uno solo: `feature`, `bug`, `improvement` o `refactor` |
| `modules` | sí | Lista de uno o varios: `navigation`, `openapi`, `playground`, `pipeline`, `ai-chat`, `workflow` |
| `relaciones` | no | Lista de `{tipo, a, nota?}`, como en Linear: `blocked-by`, `related`, `duplicate` |

Los mismos valores que en Linear (grupos `type` y `module`) y en GitHub (`kind/…`, `module/…`). Los tipos de los commits (`feat`, `fix`, `refact`…) son otra cosa y no cambian: al clasificar, `feat` → `feature`, `fix` y `hotfix` → `bug`, `refact` → `refactor`, `chore` → `improvement`.

El archivo se crea al arrancar la tarea (metadatos y la intención) y **se completa antes de abrir el PR** con lo que realmente quedó. Puede ser tan largo como haga falta.

## Objetivo (`DL-xxx.md`)

Solo `titulo` y, opcionalmente, `relaciones`; debajo, qué se quiere lograr y para quién.

## Documentos de trabajo (`.work/`)

`.work/DL-xxx-xx/` guarda lo que se genera mientras se trabaja: `NN-analysis.md`, `NN-scope.md`, `NN-use-cases.md` e informes, numerados por orden de creación. Está en `.gitignore`: es temporal y el usuario lo sube a Drive. **Lo que deba perdurar se escribe en el entregable**, no solo en `.work/`. En una sesión en la nube, `.work/` se pierde al cerrarse el contenedor: avísalo al usuario y entrégale los documentos antes.

## Tareas anteriores

Las tareas registradas con el formato viejo (`.tasks/<epica>/DL-xxx/DL-xxx-xx/task.md`) siguen así hasta que DL-031-01 las migre: al buscar folios usados, míralas también dentro de las carpetas de épica. No crees nodos nuevos con ese formato.

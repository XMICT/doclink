---
name: planning
description: Lleva una idea de doclink desde que nace hasta ser una tarea lista para empezar, en un backlog fuera del repositorio — ideas (captura), requirement (definición con tareas candidatas) y roadmap (priorización). Invocar cuando el usuario quiera capturar una idea o un pendiente, definir qué se va a construir, partir algo grande en tareas, decidir el orden de lo que sigue o escriba /planning, con o sin argumentos. No crea tareas en `.tasks/` ni asigna folios: eso lo hace `task`.
---

# planning — Del dolor a la tarea lista

Orquesta tres fases opcionales, cada una con su archivo de instrucciones dentro de esta carpeta. Todas trabajan sobre **elementos del backlog** (ideas, requerimientos y tareas candidatas), que viven **fuera del repositorio**.

| # | Fase | Archivo de instrucciones | Entrada | Produce |
|---|---|---|---|---|
| 1 | `ideas` | `ideas/SKILL.md` | Una idea, un dolor, un aviso del build o un pendiente | Elemento **Idea** |
| 2 | `requirement` | `requirement/SKILL.md` | Una idea | Elemento **Requerimiento** con tareas candidatas |
| 3 | `roadmap` | `roadmap/SKILL.md` | Requerimientos | Orden y prioridad; tareas candidatas **Listas** |

Los archivos de instrucciones **no son skills independientes**: se leen con Read cuando este orquestador determina la fase. Los nombres de fase son también los valores válidos de `$ARGUMENTS`. Todas las fases son opcionales: una idea ya clara puede entrar directo a `requirement`, y un requerimiento ya definido, directo a `roadmap`.

## Reglas que valen para todas las fases

- **Nunca escribe en `.tasks/` ni asigna folios `DL-xxx-xx`.** La tarea nace en la skill `task`, cuando arranca. Mientras tanto, un elemento solo tiene la referencia que le da su destino.
- **Solo usa lo que hay en la terminal**: `git`, `gh`, `npm`, `node` y el destino activo. No nombra herramientas de plataformas externas ni depende de ellas.
- **Confirmación antes de crear o editar** un elemento en el destino. Mostrar el elemento completo es parte de la fase; escribirlo requiere un "sí" explícito. Leer no pide confirmación.
- **Una idea no es una tarea.** Lo pendiente que deja una tarea, un análisis o un aviso del build se captura aquí con `ideas`, no en el entregable de una tarea.
- **Solo hechos del repositorio.** Cada afirmación sobre doclink ("no existe", "ya lo hace") viene de algo que se vio en el código o en `.tasks/`; si no, se marca como supuesto.

## Destino activo

Dónde vive el backlog lo describe un archivo de `destinations/`; las fases hablan de "el tracker" y no cambian al cambiar de destino.

| Destino | Archivo | Cuándo |
|---|---|---|
| `manual` | `destinations/manual.md` | Siempre disponible: el elemento se entrega en la conversación para copiarlo donde el usuario quiera |
| `linear` | `destinations/linear.md` | Equipo XMICT de Linear, con el MCP de Linear conectado; el usuario lo pide o ya hay elementos ahí |

Si el usuario no indica otro, el destino activo es `manual`; si pide Linear y el MCP no responde, se vuelve a `manual` y se avisa. Nómbralo al empezar ("Destino activo: manual"). Un destino nuevo es un archivo nuevo en `destinations/`; las fases no se tocan.

---

## PASO 1 — Resolver argumentos

Analiza `$ARGUMENTS`:

- **Vacío** → ve a **PREGUNTA 1**.
- **Una fase conocida** (`ideas`, `requirement`, `roadmap`) → ejecútala directamente leyendo su archivo; si la fase necesita un elemento y no hay uno en la conversación, pídelo.
- **Texto libre** (una idea, un dolor, un pendiente) → trátalo como la entrada de `ideas` y arranca ahí.

## PREGUNTA 1 — "¿Qué quieres hacer?"

Usa `AskUserQuestion` con estas opciones y marca como recomendada la que corresponda según lo que haya en la conversación (una idea suelta → capturar; una idea capturada → definir; requerimientos definidos → priorizar):

1. **Capturar una idea** → fase `ideas`
2. **Definir un requerimiento** → fase `requirement`
3. **Priorizar lo que sigue** → fase `roadmap`

## Entre fases

Al terminar una fase, ofrece la siguiente ("La idea quedó capturada. ¿La definimos como requerimiento?") sin imponerla. Cuando las tareas candidatas quedan **Listas**, el siguiente paso es la skill `task`: indica qué tarea conviene arrancar primero y recuerda que el folio se asigna ahí.

---

## Atribución

Las fases se adaptan de las skills `product-brainstorming`, `write-spec` y `roadmap-update` del plugin `product-management` de Anthropic (Apache-2.0). Ver `NOTICE` y `LICENSE` en esta carpeta.

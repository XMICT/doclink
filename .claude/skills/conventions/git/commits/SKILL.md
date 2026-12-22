---
name: conventions/git/commits
description: Formato obligatorio de mensajes de commit de doclink. El título lleva el folio de la tarea `DL-xxx-xx` (sin corchetes) y dice el escenario desde la perspectiva del usuario; el detalle técnico va en líneas `- type(scope)` (tipos en inglés, voz pasiva en español, scope en kebab-case). Define también el título del PR y el commit de versión. Usar SIEMPRE antes de generar el mensaje de cualquier commit (git commit), sin que el usuario lo pida explícitamente.
---

# Estilo de commits

Formato de referencia para Claude. **Cada commit debe seguir estas reglas sin excepción.** Este archivo es el único lugar donde se define el formato del mensaje.

---

## Formato

```
DL-xxx-xx Escenario desde la perspectiva del usuario
- type(scope) Detalle técnico en voz pasiva
- type(scope) Otro detalle técnico

Co-Authored-By: …
```

- **Título:** una línea, `DL-xxx-xx Escenario`. El folio es el de la tarea en `.tasks/` y **va sin corchetes**, seguido de un espacio.
- **Líneas con guión:** una por cambio técnico, con el formato `- type(scope) descripción`. Son opcionales cuando el título ya lo dice todo (un cambio de un solo propósito).
- **El mismo folio nombra la rama** (ver [`branches`](../branches/SKILL.md)).

**Commit y pull request no llevan el mismo título.** El commit es `DL-023-01 Escenario…`, **sin** corchetes. El título del PR es `[DL-023-01] Escenario…`, **con** corchetes (lo arma `processes/submit-pr`). El squash de un PR deja en `main` o `release` el título del PR con su número: `[DL-028] Reorganización del código por módulos y tipo de archivo (#27)`.

---

## Formas según el origen

**Con folio de tarea** (lo habitual):
```
DL-028-01 Cada módulo separa sus archivos por tipo para saber de un vistazo qué hace cada uno
- refact(docs) Se separan components/, services/, config/ y plugins/
- refact(openapi) Se separan components/ y services/
- chore(docs) CLAUDE.md describe las carpetas por tipo y qué va en cada una
```

**Sin folio** (fix o mejora puntual que aún no tiene tarea en el registro, p. ej. un `chore` de bookkeeping): el título va solo, sin folio ni corchetes, y el detalle va en las viñetas. Si se trata de trabajo que merece tarea, primero se registra la tarea.
```
El grafo de tareas refleja lo integrado a release y registra DL-010 como descartada
- chore(tasks) Se marcan las tareas integradas como en-release con su PR
```

**Versión** (el commit que mueve lo ya publicado a liberado; el número es el `version` de `package.json`):
```
[v0.3.0] Las 16 tareas integradas en release pasan a liberadas
- chore(tasks) Se marcan como liberadas con la versión y la fecha de cierre
```
El historial antiguo usa `v0.2.3 - fix(nav) …`; la forma vigente es `[vX.Y.Z] Título`. Ver [`branches`](../branches/SKILL.md#5-versiones).

---

## El título

El título responde **qué logra el commit para quien usa o mantiene doclink**, no qué se tocó en el código.

- **Escribe el escenario** en lenguaje natural, desde la perspectiva del usuario: qué puede hacer ahora, qué deja de fallar o qué queda resuelto. El usuario de doclink es quien lee la documentación, quien escribe contenido en el backend o quien mantiene el proyecto.
- **Sin términos técnicos:** nada de nombres de archivos, funciones ni verbos de código (`refactor`, `fix en…`, `se agrega el campo…`). Eso va en las viñetas.
- **Una sola frase, sin punto final**, y concreta: `Arreglos varios` no dice nada.
- **Menos de 50 caracteres**, sin contar el folio. Una sola idea por título y sin encadenar preposiciones ni artículos (`de … de … en el …`): lo que no cabe va en las viñetas y, en una tarea, en la descripción de su `task.md`. La misma regla vale para el `titulo` de un objetivo y de una tarea y para el título del PR, que repiten el del commit.

| ✗ Técnico | ✓ De escenario |
|---|---|
| `Fix en resolve.js línea 82` | `Los grupos de la navegación se anidan` |
| `Se agrega aviso en remark-validate-links` | `Un enlace roto avisa en el build sin detenerlo` |
| `Refactor de src/lib a src/shared` | `Las piezas compartidas tienen lugar propio` |
| `Se corrige expander para $ref externos` | `El playground muestra los esquemas externos` |

---

## Tipos (en las líneas con guión)

| Tipo | Cuándo |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de bug |
| `refact` | Refactorización sin cambio de comportamiento |
| `hotfix` | Corrección urgente en producción |
| `chore` | Cambios menores: mensajes, renombres, comentarios, documentación, registro de tareas, sin impacto en el comportamiento |
| `recovery` | Recuperar código eliminado por error |

---

## Reglas

- **No cortes oraciones con saltos de línea.** Cada título o línea con guión va completo en una sola línea, aunque sea larga; el salto de línea solo separa líneas con guión, nunca parte una frase por la mitad.
- **Las líneas con guión** usan siempre el formato `- type(scope) descripción`.
- **Voz pasiva en español** para las descripciones técnicas: Se soluciona · Se implementa · Se agrega · Se remueve · Se mejora · Se refactoriza · Se separa · Se centraliza · Se normaliza.
- **Los tipos** siempre en inglés (`feat`, `fix`, `refact`…).
- **El scope** es el nombre del módulo, método o archivo afectado, en kebab-case (`openapi`, `nav`, `claude-md`, `remark-validate-links`).
- Si el commit toca varios archivos con propósitos distintos, cada cambio lleva su propia línea. Si esos propósitos son escenarios distintos para el usuario, probablemente son commits distintos.
- **Si cambia un formato que consumen los repositorios hermanos** (marcadores OpenAPI, nodos de `nav.json`, validación de enlaces), dilo en una línea con todas sus letras y recuerda al usuario que el contrato de [`documentation`](../../documentation/SKILL.md) y `scripts/CLAUDE.md` debieron actualizarse.
- **Cuando el commit lo escribe Claude**, el mensaje termina, tras una línea en blanco, con la línea de coautoría que indique el sistema (`Co-Authored-By: …`).

---

## Antes de proponer un commit

```bash
git status --short                       # qué va a entrar
git diff --cached                        # revisar lo que ya está en staging
node --test <archivo>                    # pruebas del código tocado, p. ej. scripts/openapi/expander.test.js
npm run types:check                      # si el cambio toca src/ o tipos
npm run build                            # si toca scripts/, rutas, el render o los enlaces
```

- No hay `npm test` ni linter configurado: las pruebas se corren por archivo y la verificación es `types:check` y `build` (ver [`tests`](../../tests/SKILL.md)). **Si alguna falla, dilo y no propongas el commit** hasta que el usuario decida.
- **El cambio y su documentación van en el mismo commit:** si invalida `CLAUDE.md`, `scripts/CLAUDE.md`, el contrato de [`documentation`](../../documentation/SKILL.md) o una skill, actualízalo en ese mismo commit.
- **Si la tarea está registrada en `.tasks/`**, el commit de cierre deja su `task.md` al día (`commits`, `estado`) y se corre `npm run tasks`. Un commit no puede contener su propio hash, así que los hashes se registran en un commit de seguimiento (`chore(tasks)`).

En qué rama se commitea, quién autoriza el commit y qué no puede entrar (archivos prohibidos, `git add -A`) está en [`conventions/git`](../SKILL.md).

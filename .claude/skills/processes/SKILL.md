---
name: processes
description: Procesos repetibles de doclink que ejecutan una rutina de pasos con efectos fuera del código, cada uno con su formato y sus confirmaciones. Hoy incluye subir el pull request de una tarea (título, descripción, base, etiquetas, push y `gh pr create`). Usar cuando el usuario pida «sube el PR», «abre el pull request», «crea el PR», «manda esto a release» o cierre una tarea y falte publicarla. Identifica qué proceso aplica y a qué archivo dirigirse.
---

# processes — Rutinas de doclink

Un proceso es una secuencia de pasos con su formato y sus reglas de confirmación. A diferencia de `conventions` (que dice cómo se escribe algo), un proceso **hace** algo: toca git, el remoto o GitHub, así que cada uno define cuándo debe detenerse y pedir autorización.

| Vas a… | Lee | Qué define |
|---|---|---|
| Subir el pull request de una tarea | `.claude/skills/processes/submit-pr/SKILL.md` | Formato del PR (título, descripción, base, etiquetas) y la rutina para verificar, confirmar, subir y abrirlo |

**Lee solo el que aplica.** Las carpetas de `processes/` **no son skills independientes**: solo `processes` está registrada y todo lo demás se lee con Read.

Un proceso se apoya en las convenciones: por ejemplo, el título del PR lleva el folio de `conventions/git/branches` y el escenario de `conventions/git/commits`, y al terminar actualiza el `task.md` de la tarea en `.tasks/`.

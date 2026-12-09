---
name: procesos
description: Procesos repetibles de doclink que ejecutan una rutina de pasos con efectos fuera del código, cada uno con su formato y sus confirmaciones. Hoy incluye subir el pull request de una actividad (título, descripción, base, etiquetas, push y `gh pr create`). Usar cuando el usuario pida «sube el PR», «abre el pull request», «crea el PR», «manda esto a release» o cierre una actividad y falte publicarla. Identifica qué proceso aplica y a qué archivo dirigirse.
---

# procesos — Rutinas de doclink

Un proceso es una secuencia de pasos con su formato y sus reglas de confirmación. A diferencia de `convenciones` (que dice cómo se escribe algo), un proceso **hace** algo: toca git, el remoto o GitHub, así que cada uno define cuándo debe detenerse y pedir autorización.

| Vas a… | Lee | Qué define |
|---|---|---|
| Subir el pull request de una actividad | `.claude/skills/procesos/subir-pr/SKILL.md` | Formato del PR (título, descripción, base, etiquetas) y la rutina para verificar, confirmar, subir y abrirlo |

**Lee solo el que aplica.** Las carpetas de `procesos/` **no son skills independientes**: solo `procesos` está registrada y todo lo demás se lee con Read.

Un proceso se apoya en las convenciones: por ejemplo, el título del PR lleva el folio de `convenciones/git/ramas` y el escenario de `convenciones/git/commits`, y al terminar actualiza el `actividad.md` de la actividad en `.activities/`.

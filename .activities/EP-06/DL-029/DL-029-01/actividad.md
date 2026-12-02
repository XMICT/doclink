---
id: DL-029-01
tipo: refact
titulo: Claude aplica las reglas de commits y el estilo de código del proyecto sin que haya que pedírselo
estado: en-curso
rama: DL-029
commits:
  - 5651fdd
inicio: 2026-11-29
---

COMMIT_STYLE.md pasa a una regla de .claude/rules/ y CODING_STYLE.md a una skill coding-style; además la arquitectura de src/ pasa a una regla por ruta, el registro de actividades a una skill, y se agrega un settings.json compartido con un hook que valida el grafo.

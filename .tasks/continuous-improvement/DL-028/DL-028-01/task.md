---
id: DL-028-01
tipo: refact
titulo: El equipo encuentra cada funcionalidad del proyecto en una sola carpeta dentro de src/
estado: en-release
rama: DL-028
pr: 27
commits:
  - 538aabf
  - 60701f2
  - fe9de9a
  - 19f7d88
  - b20980e
  - dea30cd
  - eea9186
  - bde5d76
  - '3875376'
  - aea4505
  - 68f7279
inicio: 2026-11-29
cierre: 2026-11-29
relaciones:
  - tipo: depende-de
    a: DL-027-01
---

Se mueve el código a src/ y se agrupa por funcionalidad (docs, openapi, ai-chat y shared) y por tipo de archivo, dividiendo lib/source.ts y components/ai/search.tsx.

---
id: DL-025-01
tipo: fix
titulo: Los autores del backend enlazan páginas con la ruta real del archivo
estado: liberada
rama: DL-025
pr: 23
commits:
  - 79ec597
version: v0.3.0
inicio: 2026-11-03
cierre: 2026-11-10
nota: 'Modo híbrido implementado en lib/remark-validate-links.ts; los enlaces no resolubles son avisos, no errores. Pendiente: 6 enlaces a documentation/*.md fuera del nav, 2 enlaces híbridos, migrar 210 enlaces lógicos del repo hermano y decidir si se pasa a estricto.'
relaciones:
  - tipo: relacionada
    a: DL-012-01
    nota: DL-012 y DL-013 corrigieron la resolución de enlaces contra modules/; esta actividad cambia la convención de ruta que escribe el autor.
  - tipo: relacionada
    a: DL-013-01
---

Los enlaces entre páginas se escriben con la ruta física relativa (incluyendo docs/) y doclink los traduce a la ubicación lógica de modules/; los enlaces que no se pueden resolver avisan en lugar de romper el build.

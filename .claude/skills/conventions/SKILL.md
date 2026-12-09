---
name: convenciones
description: Convenciones obligatorias de doclink para escribir código (arquitectura por módulo y tipo de archivo, principios, nomenclatura, estilo, errores, asincronía), pruebas, ramas y versiones, mensajes de commit y el contrato de formatos del manual que doclink renderiza (`nav.json`, `openapi.yaml`, páginas `.mdx`). Usar SIEMPRE antes de escribir o editar código o sus pruebas, antes de proponer una rama, antes de generar el mensaje de cualquier commit (incluso cuando el usuario pida "haz commit") y antes de crear o editar el contrato de documentación. Identifica cuál aplica y a qué archivo dirigirse. Lo siguen los agentes `desarrollador`, `tester` y `documentador`.
---

# convenciones — Cómo se hace cada cosa en doclink

doclink es un renderizador puro: no tiene contenido propio, lee el repositorio hermano (`../<BACKEND_REPO>`) y lo presenta con Next.js y Fumadocs. Reúne cinco convenciones. Cada una vive en su carpeta, con su propio `SKILL.md`; `codigo`, `git` y `documentacion` tienen además un archivo por tema que se lee con Read antes de escribir algo de ese tema.

| Vas a… | Lee | Qué define |
|---|---|---|
| Diseñar o ubicar código nuevo (una ruta, un módulo, un servicio, un componente, un script del pipeline) | `.claude/skills/convenciones/arquitectura/SKILL.md` | Estructura `src/app` + `src/modules` + `src/shared`, significado de cada carpeta de tipo, dirección de las dependencias, tabla «dónde va el código nuevo» y reglas de importación |
| Escribir o editar código | `.claude/skills/convenciones/codigo/SKILL.md` | Índice de reglas de código: principios, nomenclatura y nombres de archivo, estilo, errores, asincronía, comentarios y refactorización |
| Escribir o revisar pruebas, o decidir cómo verificar un cambio | `.claude/skills/convenciones/tests/SKILL.md` | `node --test` con las pruebas junto al código, qué debe afirmar una prueba, `npm run types:check`, `npm run build` y el `BACKEND_REPO` de pruebas |
| Proponer o crear una rama, generar el mensaje de un commit, subir una versión, o saber qué puede hacer Claude con git | `.claude/skills/convenciones/git/SKILL.md` | Reglas de git para Claude, flujo de ramas y versiones (`git/ramas`), formato del mensaje (`git/commits`) |
| Crear o editar el contrato de los formatos que doclink renderiza | `.claude/skills/convenciones/documentacion/SKILL.md` | Formato de `docs/index.json`, `nav.json`, `openapi.yaml` y páginas `.mdx`, redacción y enlaces, más una plantilla por tipo de archivo |

**Lee solo la que aplica.** Cada una indica a su vez qué archivo de su carpeta o sub-skill leer según lo que vas a escribir.

Las carpetas de `convenciones/` **no son skills independientes**: solo `convenciones` está registrada, y todo lo demás se lee con Read. Por eso se invoca siempre `convenciones` y después se lee el archivo que corresponde.

**Lo general y lo de cada tema no se duplican.** `arquitectura` dice dónde va cada cosa, `codigo` cómo se escribe, `tests` cómo se prueba, `git` cómo se versiona y `documentacion` qué formato espera doclink del contenido. Una regla vive en un solo lado y se enlaza desde el otro. Los comandos, el pipeline de `scripts/` y las variables de entorno están en `CLAUDE.md` y `scripts/CLAUDE.md`.

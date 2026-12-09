---
name: convenciones/documentacion
description: Contrato de los formatos que doclink renderiza: `docs/index.json`, `[modulo]/docs/nav.json`, `api/openapi.yaml` con sus marcadores, páginas `.mdx` y enlaces entre páginas. Los escribe el repositorio hermano (`../<BACKEND_REPO>`) y los consume doclink. Identifica qué sub-skill aplicar según el archivo. Lo siguen el agente `documentador` (al documentar un cambio de doclink o al actualizar este contrato) y quien cambie el pipeline de `scripts/` o el plugin de enlaces. Usar SIEMPRE antes de crear o editar este contrato o de cambiar un formato que doclink acepta.
---

# convenciones/documentacion — Contrato de los formatos que doclink renderiza

doclink no tiene contenido propio: lo escriben los repositorios hermanos y doclink solo lo lee, enlaza y presenta. Esta skill es el **contrato** entre ambos lados: qué formato de archivo espera el pipeline (`scripts/`) y el render (`src/`), y qué convenciones de redacción tiene el manual que se publica.

Sirve para dos cosas:

- **Al cambiar doclink**: si un cambio altera un formato que se acepta (un marcador nuevo, un tipo de nodo de navegación, la validación de enlaces), este contrato y `scripts/CLAUDE.md` se actualizan en el mismo commit.
- **Al escribir o revisar contenido de un manual** (por ejemplo, para preparar un backend de pruebas o explicar un aviso del build): la plantilla de cada archivo está en su sub-skill.

El manual lo lee gente que no tiene el código a la vista: frontend, QA, soporte y usuarios nuevos. Por eso describe **lo que el sistema hace hoy**, en lenguaje de negocio, y cada dato sale de algo que se vio en el código.

---

## Cómo trabajar

1. **Lee primero lo que el módulo ya tiene** e imítalo (ver *Las convenciones del módulo mandan*).
2. **Lee el sub-skill del archivo** que vas a escribir (tabla siguiente) y úsalo como plantilla.
3. **Contrasta cada afirmación sobre el formato con el código de doclink** (`scripts/nav/resolve.js`, `scripts/openapi/expander.js` y `model-schema.js`, `src/modules/docs/plugins/remark-validate-links.ts`) y con `scripts/CLAUDE.md`. Si el contrato y el código discrepan, gana el código: se corrige el contrato y se avisa.
4. **Valida** antes de dar el trabajo por terminado (ver *Validación*).

---

## Sub-skills por tipo de archivo

| Archivo | Sub-skill |
|---|---|
| `api/openapi.yaml`, `api/schemas.yaml` | `convenciones/documentacion/openapi` |
| `nav.json`, `docs/index.json` | `convenciones/documentacion/nav` |
| Páginas `.mdx` y estructura de la carpeta `docs/` | `convenciones/documentacion/page` |

Los sub-skills **no son skills independientes**: se leen con Read en `.claude/skills/convenciones/documentacion/<sub-skill>/SKILL.md`.

---

## Dónde vive cada cosa

| Dónde | Qué es |
|---|---|
| `../<BACKEND_REPO>/[modulo]/docs/` | El manual de un módulo: `nav.json` (su menú), páginas `.mdx` (la guía) y la especificación de la API (`api/openapi.yaml` y, si hace falta, `api/schemas.yaml`). |
| `../<BACKEND_REPO>/docs/index.json` | El menú raíz: registra el `nav.json` de cada módulo dentro de una sección. Es el punto de entrada del pipeline. |
| doclink (este repositorio) | Lo publica: `scripts/index.js` recorre `docs/index.json` → cada `nav.json` → las páginas, crea symlinks en `.generated/modules/` y expande los marcadores del `openapi.yaml` contra los modelos Sequelize y los validadores del backend. Por eso **nunca se escribe a mano el schema de un modelo ni de un payload**: se señala con un marcador. |
| `.generated/` | Salida del pipeline (git-ignored). No se edita: se regenera en cada `npm run dev` / `build` / `setup`. |

## Las convenciones del módulo mandan

Cada módulo del backend tiene las suyas, y mandan sobre las plantillas de los sub-skills: hay módulos con `flujo.mdx` y otros con `req-flujo.mdx`; con `api/` o con `api-v2/`; planos o con subcarpetas por tema; con o sin `guia-practica.mdx`. Antes de escribir, abre lo que existe y sigue sus nombres de archivo, sus tags, su estilo de `operationId` y su tono. Las plantillas son para lo que todavía no existe.

Lo que no se toca: no se reescribe ni se «mejora» lo que el cambio no afecta, aunque no siga las plantillas.

---

## Redacción

- **Lenguaje de negocio.** «El autorizador aprueba la solicitud y queda lista para comprarse», no «hace un PATCH a `/modulo/autoriza/:id`».
- **El para qué antes del cómo:** cada sección abre con el propósito desde la perspectiva del usuario.
- **Estados por su nombre:** «**Pendiente** (en espera de revisión)», nunca «estatus 2» ni un código interno.
- **Términos del dominio explicados la primera vez que aparecen**, en una frase y sin jerga. Ejemplo: «póliza: registro que agrupa movimientos contables, como un asiento de diario».
- **Diagramas en bloques ```` ```mermaid ````**, nunca en ASCII (doclink los renderiza con el componente `Mermaid`).
- **Íconos:** nombres PascalCase de [lucide.dev](https://lucide.dev) (`"FlaskConical"`, `"ShieldHalf"`), nunca Font Awesome.
- **Componentes MDX disponibles** (los que registra `src/modules/docs/components/mdx-components.tsx`): `Callout`, `Card`, `Cards`, `Mermaid`, `Accordion`, `Accordions`, `Steps`, `Step`, `Tabs`, `Tab`, más los de Fumadocs por defecto. Un componente que no está ahí no se renderiza: agregarlo es un cambio de doclink y este contrato se actualiza.

## Enlaces

doclink valida en cada build los enlaces markdown a `.md`/`.mdx` (`src/modules/docs/plugins/remark-validate-links.ts`) en modo **híbrido** mientras los repositorios hermanos migran:

| Forma | Cómo se escribe | Qué hace doclink |
|---|---|---|
| **Ruta física** (preferida) | Relativa al archivo que contiene el enlace, tal como está en el backend, **con** `docs/`: `[Compra](../../compra/docs/flujo.mdx)` | La traduce a su ubicación en `.generated/modules/` y reescribe el enlace |
| **Ruta lógica** (heredada) | Relativa a la ubicación publicada, **sin** `docs/`: `[Compra](../compra/flujo.mdx)` | La acepta tal cual, sin reescribir |

Si ambas resolvieran a archivos distintos, gana la física. Para enlazar a una sección se agrega el ancla (`flujo.mdx#autorizado`).

**Un enlace que no se puede resolver no rompe el build:** se deja como está y se imprime `⚠ [enlaces] <archivo>:<línea> "<enlace>": <motivo>`, con la corrección sugerida cuando se puede («no existe; ¿quisiste decir…?»). Los motivos habituales son que el destino no existe o que existe pero no está en la navegación (hay que agregarlo a un `nav.json` o quitar el enlace). Los enlaces con esquema (`https://…`) no se validan. Los avisos se corrigen igual: un enlace roto llega al lector.

En los componentes JSX el `href` es absoluto y va sin `docs/` del backend: `<Card href="/docs/[modulo]/flujo">` para una página y `<Card href="/docs/[modulo]/api/[operationId]">` para un playground (la ruta base es `docsRoute`, `/docs`, en `src/shared/config/app.ts`).

Se enlaza con generosidad: los permisos a su página de permisos, los estados y el tutorial a `flujo`, cada configuración a su página.

---

## Validación

doclink no trae un validador de contenido aparte: lo que valida es el propio pipeline, y se revisa corriendo el build contra el repositorio que se está documentando (o un backend de pruebas, ver [`tests`](../tests/SKILL.md)):

```bash
npm run setup     # pipeline: navegación, symlinks y expansión OpenAPI; aborta si falta una página o un fragmento
npm run build     # además compila y emite los avisos ⚠ [enlaces]
```

Qué detecta cada uno:

- Aborta (`setup`): `docs/index.json` o un fragmento inexistente o con ciclo, una página `.mdx` o un `openapi.yaml` que el `nav.json` lista y no existe, un nodo de tipo desconocido.
- Avisa sin abortar: un spec que no se pudo expandir (el módulo se omite), un enlace no resoluble (`⚠ [enlaces]`), un modelo Sequelize no encontrado (la asociación se omite en silencio).
- Se revisa a mano: que los `operationId` de `nav.json` existan en el `openapi.yaml`, que los tags de las operaciones estén declarados y que cada campo de un marcador exista en el modelo (ver `openapi`).

Se corrige todo error introducido por el cambio; los que ya existían se reportan, no se arreglan de paso.

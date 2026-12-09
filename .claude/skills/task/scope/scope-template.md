# Plantilla — `NN-alcance.md`

Estructura fija del documento de alcance. Reglas de uso:

- Los textos entre `[corchetes]` son instrucciones: se sustituyen por el contenido real y no quedan en el documento.
- Las secciones marcadas *(si aplica)* se omiten por completo cuando no corresponden; no se dejan vacías ni con "N/A".
- **Nunca** código de implementación (clases, funciones, pseudocódigo). Sí los formatos de contrato completos (fragmentos de `nav.json`, OpenAPI o MDX; JSON de petición y respuesta de una ruta).
- Todas las fases usan **exactamente el mismo esqueleto**, en el mismo orden: **Resultado esperado** (qué se debe poder verificar) separado de **Implementación** (cómo se construye, por funcionalidad y por capas).
- Solo se documentan las **capas que la funcionalidad toca**: una capa sin cambios se omite.
- **Seguimiento:** `Estado` y `Commit` arrancan como `Pendiente` y `—`. Los llena `implementacion` conforme construye la fase, y es esa fase la que agrega al final, solo si hubo alguna, una sección `### Desviaciones`. Al redactar el alcance no se escribe nada de esto.

---

```markdown
# <ID> — Alcance

## Introducción
[2-3 párrafos: qué va a cambiar y cómo. Referencia a la actividad `DL-xxx-xx` y, si existe, a su `NN-analisis.md` para el contexto conceptual, sin repetirlo. Indica que este documento es la fuente para implementar.]

| Fase | Qué entrega | Depende de |
|------|-------------|------------|
| 1 | [Una línea con lo que queda funcionando al cerrar la fase] | — |
| 2 | ... | Fase 1 |

[Solo si el orden de construcción no coincide con el numérico o hay dependencias cruzadas: un `mermaid flowchart` con las fases y una viñeta por dependencia explicando por qué.]

## Glosario *(si aplica)*
[Solo términos del dominio que el documento usa con un significado específico en esta actividad.]

| Término | Significado en esta actividad |
|---------|-------------------------------|

## Punto de partida: lo que el código hace hoy
[Fecha y rama sobre las que se verificó. Rutas relativas a la raíz de doclink.]

| Pieza | Comportamiento actual | Consecuencia para esta actividad |
|-------|----------------------|----------------------------------|
| ... | ... | [Qué fase lo toca y cómo; si contradice al análisis, aquí se refleja el dato del código] |

## Arquitectura

### Módulos afectados
| Módulo o carpeta | Tipo | Acción | Fase |
|--------|------|--------|------|
| ... | Existente / Nuevo | ... | 1 |

### Estructura de alto nivel
```
[Árbol de carpetas de `scripts/` y `src/` que toda la actividad toca, sin contenido de archivos. Marca (nuevo) / (modificado) / (se retira) y, al lado, el número de fase que lo toca.]
```

### Mapa de rutas *(si aplica)*
[Rutas de `src/app/` nuevas, modificadas o retiradas, y cambios en la reescritura de `src/proxy.ts`. Aclara el orden si hay choques posibles entre rutas fijas y dinámicas.]

| # | Ruta | Tipo (página, route handler, layout) | Módulo del que importa | Fase |
|---|------|--------------------------------------|------------------------|------|

### Convenciones transversales *(si aplica)*
[Reglas que valen para todas las fases: avisos que no rompen el build frente a errores que sí, caché incremental de OpenAPI, alias `@/`, negociación de contenido. Cierra con la nota: los nombres de archivos y clases del documento son propuestos y los ajusta `implementacion` según `convenciones/codigo`.]

### Contenido del backend, formatos y entorno afectados
[Vista consolidada de todas las fases: el contenido o fixtures del backend (`../<BACKEND_REPO>/docs/`) que cambian o se necesitan para probar, el marcador u opción de `nav.json`/OpenAPI/MDX que cambia (y, si cambia, el ajuste a `convenciones/documentacion` y a `scripts/CLAUDE.md`), y las variables de entorno nuevas. Si no hay cambios: "No cambia ningún formato del backend ni el entorno."]

| Formato, contenido o variable | Cambio | Fase |
|-------------------------------|--------|------|

---

## Fase 1 — [Nombre de la fase]

**Entrega:** [Una frase: qué queda funcionando y verificable al cerrar la fase.]
**Depende de:** [— | Fase N, con el motivo en pocas palabras]
**Estado:** Pendiente
**Commit:** —

### Resultado esperado
[Todo lo que se puede verificar sin mirar cómo está construido: el contrato y el criterio de cierre.]

#### Contrato *(si aplica)*
[Cuando cambia un formato que el backend escribe o una ruta que doclink expone: el fragmento completo del formato (marcador, opción de nav, spec) o la petición, respuesta y errores de la ruta. Si la fase tiene varias funcionalidades, un bloque por funcionalidad con el mismo nombre que en Implementación.]

#### Pruebas y criterios de aceptación
[Cada fila es una condición verificable que da por buena la fase y, a la vez, el escenario que se prueba.]

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | ... | [Nombre, o "Todas"] | [`node --test` sobre <archivo> · `npm run types:check` · `npm run build` con un `BACKEND_REPO` de prueba · verificación manual en `npm run dev`] |

### Implementación
[Cómo se construye lo anterior. Se organiza por funcionalidad y, dentro de cada una, por capas.]

#### Contexto *(si aplica)*
[Qué ya existe y se reutiliza, y qué cambia respecto al patrón vigente — viñetas, solo si aporta. La ubicación de lo que se toca está en "Estructura de alto nivel".]

#### Funcionalidad 1.1 — [Nombre]
[Una línea: qué hace. Si la fase tiene una sola funcionalidad, omite este encabezado y deja las capas directamente bajo "Implementación".]

**Pipeline de `scripts/`** *(nav, symlinks, expansión OpenAPI)*
[Si no hay: omite la capa.]
- [Qué paso del pipeline cambia, cómo se comporta ante errores (error que rompe o aviso que no rompe) y qué pasa con la caché.]

**Servicios** *(`src/modules/*/services/`)*
- [Lógica o acceso a datos del servidor que cambia o se agrega.]

**Componentes y cliente** *(`components/`, `context/`, `hooks/`)*
- [UI de React que cambia o se agrega, y el estado del cliente que necesita.]

**Rutas** *(`src/app/`, `src/proxy.ts`)*
- [Página, route handler o layout, siempre delgado: de qué módulo importa y qué responde en cada caso.]

#### Funcionalidad 1.2 — [Nombre]
[Mismo esquema de capas.]

---
[Repetir el mismo esqueleto por cada fase.]

## Entregables transversales
- [Lo que aplica a todas las fases y no vive en una sola: dependencias nuevas en `package.json`, variables nuevas en `.env.template`, avisos al equipo del backend si cambia un formato que escriben.]
- La documentación de doclink que cambie (`CLAUDE.md`, `scripts/CLAUDE.md`, `convenciones/documentacion`) la genera `implementacion` al terminar todas las fases con el agente `documentador`, y los casos de prueba, `casos-uso`.
```

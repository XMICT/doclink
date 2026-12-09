---
name: convenciones/documentacion/page
description: Estructura de la carpeta `docs/` de un módulo y plantillas de sus páginas `.mdx` (introducción, flujo, permisos, configuración, entidad secundaria).
---

Las páginas son MDX renderizado por Fumadocs. Además del Markdown, solo están disponibles los componentes que registra `src/modules/docs/components/mdx-components.tsx`: `Callout`, `Card`, `Cards`, `Mermaid`, `Accordion`, `Accordions`, `Steps`, `Step`, `Tabs`, `Tab` (más los de Fumadocs por defecto). Los diagramas van en bloques ```` ```mermaid ````. Cada página debe estar listada en un `nav.json` para publicarse; los enlaces entre páginas siguen las reglas de [`documentacion`](../SKILL.md#enlaces).

## Estructura de la carpeta

```
[modulo]/docs/
├── nav.json
├── introduccion.mdx
├── flujo.mdx                  ← estados, operaciones por estado y recorrido paso a paso con playgrounds
├── [estatus.mdx]              ← solo si detallar los estados alarga demasiado flujo.mdx (ver compra/docs/estatus.mdx)
├── permisos.mdx
├── [configuracion-tema.mdx]   ← una por área de configuración con campos, reglas y endpoints propios
├── [entidad-secundaria].mdx   ← solo si hay submódulo de ítems o detalle
└── api/
    ├── openapi.yaml
    └── [schemas.yaml]         ← solo si un type: model se repite 3 o más veces
```

En un módulo nuevo no hay `guia-practica.mdx`: el tutorial vive en `flujo.mdx`, sección «Recorrido paso a paso».
Todas las páginas abren con frontmatter `title`, `description` e `icon`.

---

## `introduccion.mdx`

````mdx
---
title: "¿Qué es [Nombre del módulo]?"
description: "[Una oración con el propósito, en lenguaje de negocio]"
icon: "[NombreLucide]"
---

## El problema que resuelve
[2-3 oraciones: qué pasa sin este módulo, desde la perspectiva del usuario. Sin términos contables.]

## ¿Cómo funciona en términos simples?
[Lista numerada de 4-6 pasos; cada uno, una acción de una persona real.]

<Callout>[Una distinción importante o un malentendido frecuente.]</Callout>

## ¿Quiénes participan?
[Solo si hay roles diferenciados.]
<Cards>
  <Card title="[Rol]" icon="[NombreLucide]">[Qué hace, en 1-2 oraciones.]</Card>
</Cards>

## ¿Qué información tiene un [registro]?
| Campo | Descripción |
|-------|-------------|
| **[campo legible]** | [Para qué sirve] |

## Estados por los que puede pasar
[Solo si hay estados.]
```mermaid
flowchart LR
  A([Estado 1]) --> B([Estado 2]) --> C([Estado final])
```
[Matiz de reversibilidad o alcance, con Callout type="warn", si existe.] Nace como **[estado inicial]**; el recorrido
completo está en el [flujo del proceso](flujo.mdx).

## Configuraciones disponibles
[Solo si hay páginas de configuración.]
| Configuración | Para qué sirve |
|---------------|----------------|
| **[Tema](configuracion-tema.mdx)** | [Qué resuelve] |

<Cards>
  <Card title="Flujo del proceso" icon="RefreshCw" href="/docs/[modulo]/flujo">Estados, operaciones y playground.</Card>
  <Card title="Permisos y roles" icon="ShieldHalf" href="/docs/[modulo]/permisos">Qué puede hacer cada rol.</Card>
</Cards>
````

---

## `flujo.mdx`

Concentra todo el ciclo de vida: diagrama, operaciones por estado y recorrido paso a paso con playgrounds.

````mdx
---
title: "Flujo del proceso"
description: "Cómo se crea [el registro], cómo transita entre estados y qué operaciones admite cada uno."
icon: "RefreshCw"
---

## Estados
| Código | Estado | Descripción |
|--------|--------|-------------|
| `[código]` | **[Estado]** | [Qué significa para el usuario] |

## Diagrama
```mermaid
flowchart LR
    A(["**ESTADO 1** `estatus: X`\nDescripción corta"]):::done
    B["**ESTADO 2** `estatus: Y`\nDescripción corta"]:::stopped
    A -->|"Acción (perm. NNNN)"| B
    classDef done    fill:#16a34a,color:#fff,stroke:#15803d
    classDef stopped fill:#fee2e2,stroke:#dc2626,color:#991b1b
```
[Callout type="info" si el flujo no sigue el patrón típico; Callout type="warn" si un permiso existe en el catálogo
pero el endpoint no lo exige: no se omite.]

## Operaciones disponibles según el estado
<Accordions type="multiple">
  <Accordion title="[código] · [Estado] — [descripción corta]">
    | Operación | Endpoint | Restricción |
    |-----------|----------|-------------|
    | [Acción] | `[MÉTODO] /ruta/:id` | [Permiso o «Sin restricción adicional»] |
  </Accordion>
</Accordions>

## Recorrido paso a paso
<Steps>
  <Step>
    ### Paso 1 — [Acción] → [Estado resultante]
    [Qué hace el paso y en qué estado queda el registro. Si aplica, **Quién actúa:** rol o permiso.]
    <Card title="[Endpoint] ([MÉTODO] /ruta)" icon="Plus" href="/docs/[modulo]/api/[operationId]">Abrir playground →</Card>
    <Callout type="success">Copia el `id` de la respuesta: lo necesitas en los pasos siguientes.</Callout>
  </Step>
</Steps>

## Casos especiales
<Accordions type="single">
  <Accordion title="[Comportamiento no obvio: unicidad, valores por defecto, campos irreversibles]">[Qué pasa y por qué importa.]</Accordion>
</Accordions>

## Reglas del flujo
<Cards>
  <Card title="[Regla]" icon="[NombreLucide]">[Explicación breve]</Card>
</Cards>
````

Con muchos estados, el detalle de cada uno va a `estatus.mdx`, y `flujo.mdx` conserva la tabla, el diagrama y el
recorrido, con un link al detalle.

---

## `permisos.mdx`

````mdx
---
title: "Permisos y roles"
description: "Quién puede hacer qué dentro del módulo de [nombre]."
icon: "ShieldHalf"
---

## Tabla de permisos
| Código | Nombre | Acción que habilita | ¿Quién lo necesita normalmente? |
|--------|--------|---------------------|---------------------------------|
| **[código]** | `[CONSTANTE]` | [Acción en lenguaje natural] | [Rol típico] |

<Callout>Los permisos se asignan desde el módulo de **Perfiles**.</Callout>
[Si un permiso existe pero el endpoint no lo valida, se dice con Callout type="warn".]

## Flujo típico por rol
<Tabs items={["[Rol 1]", "[Rol 2]"]}>
  <Tab value="[Rol 1]">[Pasos que sigue, con los permisos entre paréntesis, y qué NO puede hacer.]</Tab>
</Tabs>

## Acceso por nivel organizacional
[Solo si la ruta valida nivel: con acceso a la empresa ve todas sus sucursales; con acceso a una sucursal, solo esa.]
````

---

## `configuracion-[tema].mdx`

Una por cada área de configuración con campos, reglas y endpoints propios (folios, contactos, cuentas bancarias…).
Con 1 o 2 campos simples no hace falta: van en la introducción.

````mdx
---
title: "[Configuración de folios]"
description: "[Qué resuelve, en una oración]"
icon: "[NombreLucide]"
---

## ¿Para qué sirve [tema]?
[2-3 oraciones con el problema de negocio que resuelve.]

## Campos de [la configuración]
| Campo | Obligatorio | Descripción |
|-------|-------------|-------------|
| **[campo]** | Sí/No | [Para qué sirve y sus validaciones relevantes] |

<Callout type="warn">[Restricción no obvia: unicidad, dependencia, irreversibilidad. Solo si existe.]</Callout>

## Operaciones disponibles
| Acción | Endpoint | Permiso requerido |
|--------|----------|-------------------|
| [Acción] | `[MÉTODO] /ruta` | [código o «Sin restricción adicional»] |
````

---

## `[entidad-secundaria].mdx`

Solo si hay un submódulo de líneas o detalle (`req_item`, `compra_item`, `poliza_det`…).

````mdx
---
title: "[Nombre de los ítems]"
description: "[Los ítems son…] Sin ellos, el proceso no puede avanzar."
icon: "ListChecks"
---

## ¿Qué es un [ítem]?
[Qué representa cada línea para el negocio. 1-2 oraciones.]

## Relación con el [registro padre]
```mermaid
flowchart TD
  A["[Padre] (encabezado)"] --> B["Ítem 1"]
  A --> C["Ítem N"]
```

## Cuándo se pueden modificar
| Estatus del padre | ¿Agregar? | ¿Eliminar? |
|-------------------|-----------|------------|

## ¿Qué información tiene cada [ítem]?
| Campo | Origen | Descripción |
|-------|--------|-------------|
````

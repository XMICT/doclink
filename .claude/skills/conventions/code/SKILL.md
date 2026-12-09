---
name: convenciones/codigo
description: Reglas de código de doclink (TypeScript, React y scripts Node del pipeline), listadas con enlace a su detalle. Obligatorias: nombres de archivos, nomenclatura y manejo de errores. Recomendadas: estilo, asincronía, comentarios y refactorización. La arquitectura (estructura, tipos de archivo, dependencias) está en convenciones/arquitectura. Lo siguen el agente `desarrollador` al escribir y el `tester` al revisar.
---

# convenciones/codigo

Esta skill es un **índice**: lista cada regla en una línea y enlaza a su detalle, que se lee solo cuando hace falta.
Solo las tres primeras son obligatorias; el resto son recomendaciones y no se tratan como defecto al revisar.
La estructura del código (carpetas, tipos de archivo, dependencias) está en
[`convenciones/arquitectura`](../arquitectura/SKILL.md).

## Obligatorias

| Regla | Qué fija | Detalle |
|---|---|---|
| Archivos | Cómo se llama cada componente, hook, contexto, servicio, config, plugin, tipo, util, script del pipeline y prueba; notación de punto `nombre-en-kebab.tipo.ext` y sin `index.ts` que reexporte | [archivos](archivos/SKILL.md) |
| Nomenclatura | camelCase, PascalCase y SCREAMING_SNAKE_CASE según el elemento; idioma de los nombres; sin abreviaturas | [Nomenclatura](#nomenclatura) |
| Manejo de errores | Mensajes en español con contexto; relanzar añadiendo contexto; el punto de entrada captura y no relanza; qué rompe el pipeline y qué solo avisa | [errores](errores/SKILL.md) |

## Recomendadas

| Regla | Qué sugiere | Detalle |
|---|---|---|
| Estilo | Simplicidad y legibilidad, desestructurar al inicio, early return, operadores modernos, estructuras de datos adecuadas, encadenar transformaciones, constantes en vez de literales, parámetros opcionales como objeto | [Estilo](#estilo-de-código) |
| Asincronía | `async/await` en vez de `.then()`; `Promise.all` para operaciones independientes; caché lazy | [Asincronía](#operaciones-asíncronas) |
| Comentarios | Solo el porqué, breves, sin folios de actividad ni referencias a otro código; lógica complicada con ejemplos | [comentarios](comentarios/SKILL.md) |
| Refactorización | Extraer cuando crece o se repite, adaptar antes de crear, no abstraer por anticipado | [Refactorización](#refactorización) |

## Reglas de oro

Viven en [arquitectura](../arquitectura/SKILL.md); aquí solo se listan:

1. `src/app/` solo contiene rutas: cada archivo importa de un módulo y no lleva lógica propia.
2. No se usan `index.ts` que reexporten: se importa el archivo concreto, con el alias `@/…`.
3. Las dependencias entre módulos van en un solo sentido y `shared/` no importa de ningún módulo.
4. Lo que genera el pipeline (`.generated/`) no se edita a mano, y el contenido de la documentación vive en el backend, no en doclink.

## Cómo trabajar

1. Escribe con estas convenciones, no copiando otro archivo: el código existente mezcla generaciones y estilos.
2. Ubica antes de crear: un archivo nuevo es la excepción, no el punto de partida.
3. Lee dónde va lo que vas a escribir en [arquitectura](../arquitectura/SKILL.md).
4. Reutiliza código, no estilos: si ya existe una función, componente o constante que hace lo que necesitas, úsala.
5. Respeta el contrato: si el encargo trae un formato o una firma, se respeta tal cual; los nombres propuestos son orientativos.
6. Verifica que compila y que nada se rompió: `npm run types:check` y, si el cambio toca el pipeline, el build o el render, `npm run build` (ver [`tests`](../tests/SKILL.md)).
7. Si falta una decisión de producto que cambia el comportamiento o un formato que consumen los repositorios hermanos, no la improvises: plantéala con un par de opciones.
8. Si cambias un formato que el backend escribe (marcadores OpenAPI, nodos de navegación, enlaces), actualiza el contrato en [`documentacion`](../documentacion/SKILL.md) y `scripts/CLAUDE.md`.

---

## Nomenclatura

| Elemento | Convención | Ejemplo |
|---|---|---|
| Variables y parámetros | camelCase | `backendPath`, `modulesPath` |
| Funciones | camelCase, verbo al inicio | `resolveNav()`, `buildLinkContext()` |
| Componentes React, clases, tipos e interfaces | PascalCase | `CardWithIcon`, `LinkContext` |
| Hooks | `use` + PascalCase | `useHotKey()` |
| Constantes de valor fijo (regex, versiones, claves) | SCREAMING_SNAKE_CASE | `FILE_LINK`, `OPENAPI_CACHE_VERSION` |
| Configuración exportada (opciones y rutas) | camelCase | `appName`, `docsRoute`, `gitConfig` |
| Miembros privados de clase | prefijo `#` | `#cache` |
| Predicados | prefijo `is` / `has` | `isModelSchema`, `isExternalRef` |

**Idioma del nombre:**
- Identificadores → inglés, como todo el código existente: `resolveNav`, `pagesOutsideNav`
- Mensajes a consola o al usuario, comentarios y documentación → español siempre
- Los nombres de los formatos que escribe el backend (`operationId`, `nav.json`, `type: model`) se respetan tal como los define el contrato (ver [documentacion](../documentacion/SKILL.md))

Los nombres dicen qué es o qué hace, sin leer el cuerpo; no se abrevian ni se repiten el tipo y el contexto.

```ts
// ✓ El nombre dice todo
function buildLinkContext(modulesPath: string, navCachePath: string): LinkContext { ... }
const pagesOutsideNav = pages.filter(page => !page.inNav);

// ✗ Requiere leer el código
function build(a: string, b: string) { ... }
const filtered = pages.filter(p => !p.n);
```

---

## Estilo de código

### Simplicidad y legibilidad

Si dos soluciones producen el mismo resultado, se elige la más corta; el código que no existe no tiene bugs. Pero nunca se sacrifica legibilidad para ahorrar líneas: si un one-liner necesita un comentario para entenderse, se escribe en dos líneas. No se crean abstracciones, helpers ni carpetas hasta que haya una necesidad real.

```ts
// ✓ Directo
const title = node.title ?? 'Sin título';

// ✗ Innecesariamente verboso
let title;
if (node.title !== null && node.title !== undefined) {
  title = node.title;
} else {
  title = 'Sin título';
}
```

### Desestructurar al inicio

Los parámetros y las propiedades de objetos se extraen al inicio de la función, no en el momento de usarse; así se ve de un vistazo qué datos usa.

```ts
// ✓ Todo lo que se usa está declarado arriba
function CardWithIcon({ title, icon, href, children }: CardProps) { ... }

const { include = [], model, exclude, description, example } = node;
```

### Early return para reducir anidamiento

En lugar de envolver todo en un `if`, se retorna o lanza al detectar la condición inválida. El flujo principal queda sin anidar.

```js
// ✓ El flujo principal queda limpio
function resolveLink(href, ctx) {
  if (!href || !FILE_LINK.test(href)) return null;
  if (/^[a-z]+:\/\//i.test(href)) return null;
  return resolveFileLink(href, ctx);
}

// ✗ Todo anidado
function resolveLink(href, ctx) {
  if (href && FILE_LINK.test(href)) {
    if (!/^[a-z]+:\/\//i.test(href)) {
      return resolveFileLink(href, ctx);
    }
  }
  return null;
}
```

### Operadores modernos

No se reinventa con condicionales lo que el lenguaje ya ofrece.

```ts
const nav = root.nav ?? root;                          // nullish coalescing: solo null/undefined
cache.versions ??= {};                                 // nullish assignment
const title = node.title?.trim();                      // optional chaining

// Spread condicional en objetos
const out = { type: node.type, ...(node.icon ? { icon: node.icon } : {}) };
```

### Estructuras de datos adecuadas

Se elige según el caso de uso: `Set` para existencia rápida, `Map` para clave → valor.

```ts
const seen = new Set<string>();
const unique = items.filter(item => {
  if (seen.has(item.id)) return false;
  seen.add(item.id);
  return true;
});

const realToModules = new Map<string, string>();   // ruta real → symlink
```

### Encadenamiento de transformaciones

Para transformar colecciones se encadenan `map`, `filter`, `reduce` en lugar de loops con acumuladores.

```js
// ✓ Declarativo
const sections = nav.sections.map(section => ({
  title: section.title,
  content: processContent(section.content ?? []),
}));

// ✗ Imperativo
const sections = [];
for (const section of nav.sections) {
  sections.push({ title: section.title, content: processContent(section.content ?? []) });
}
```

### Constantes sobre valores literales

Ningún número ni string con significado aparece inline si cambia o se repite: se extrae a una constante nombrada. Las rutas, nombres y opciones de la aplicación viven en `src/shared/config/app.ts`; las constantes de un solo módulo, en su carpeta `config/` o al inicio del archivo que las usa.

```ts
// ✗ Valor mágico repetido
redirect('/docs/' + slug);
const imageUrl = '/og/docs/' + slug + '/image.png';

// ✓ Constante nombrada
import { docsRoute, docsImageRoute } from '@/shared/config/app';
redirect(`${docsRoute}/${slug}`);
```

- Si el valor puede cambiar o aparece más de una vez: constante.
- Los nombres de las constantes dicen qué significan, no su tipo de dato.
- Un valor que invalida un caché o fija un formato lleva su propio nombre y una nota del porqué (`OPENAPI_CACHE_VERSION`).

### Parámetros opcionales como objeto

Cuando una función necesita configuración adicional, se agrupa en un único parámetro objeto al final, con `{}` por defecto. Nunca varios posicionales opcionales.

```ts
// ✗ Posicionales opcionales: difícil de leer, frágil de extender
function expandSpec(spec, backendPath, openapiDir, cache, verbose, strict) { ... }

// ✓ Objeto de opciones con defaults al desestructurar
function render(page: Page, options: { withToc?: boolean; withFooter?: boolean } = {}) {
  const { withToc = true, withFooter = false } = options;
}
render(page);
render(page, { withFooter: true });
```

- Los requeridos van primero como posicionales normales.
- Cada opción tiene su propio default al desestructurar, no en la firma.
- Agregar una opción nunca rompe a los llamadores existentes.

---

## Operaciones asíncronas

### async/await siempre — nunca cadenas .then()

Las cadenas `.then()` no se usan para lógica propia. `async/await` mantiene el flujo legible, hace que `try/catch` sea coherente con el resto del código y elimina el anidamiento.

```ts
// ✓
async function loadPage(slug: string) {
  const page = await source.getPage(slug);
  return render(page);
}

// ✗
function loadPage(slug: string) {
  return source.getPage(slug).then(page => render(page));
}
```

### Promise.all para operaciones independientes

Si dos o más operaciones son independientes, se ejecutan en paralelo; no se espera una para empezar la siguiente.

```ts
// ✓ Corren al mismo tiempo
const [textA, textB] = await Promise.all([getLLMText(pageA), getLLMText(pageB)]);

// ✗ Secuencial sin necesidad
const textA = await getLLMText(pageA);
const textB = await getLLMText(pageB);
```

**Excepción en el pipeline de `scripts/`:** los specs OpenAPI se procesan **uno a uno** porque toda la introspección pasa por un único worker persistente (`scripts/openapi/backend-worker.cjs`); paralelizar ahí no aporta. Al terminar hay que cerrarlo (`closeIntrospection()`), o el proceso no sale.

### Caché lazy para valores costosos

Un valor que requiere cómputo o I/O costosos y no cambia durante la ejecución se calcula la primera vez y se guarda.

```js
let _modelsHash;
function modelsFingerprint(backendPath) {
  if (_modelsHash !== undefined) return _modelsHash;
  _modelsHash = computeHash(backendPath);
  return _modelsHash;
}
```

Si un caché depende de la lógica que lo produjo, cambiar esa lógica obliga a invalidarlo: en el pipeline OpenAPI se sube `OPENAPI_CACHE_VERSION` (`scripts/openapi/cache.js`).

---

## Refactorización

- **Extraer cuando crece o se repite**: si un bloque aparece en más de un lugar con el mismo propósito, se mueve a un solo lugar, en la carpeta de tipo que le toca (ver [arquitectura](../arquitectura/SKILL.md)); antes que un archivo nuevo, se prefiere la pieza que ya tiene esa responsabilidad. El original solo lo importa.
- **Adaptar en lugar de crear**: antes de escribir una función o componente nuevo, evalúa si el existente puede recibir una opción adicional (`renderPage(page, { withToc })`, no `renderPageWithoutToc`).
- **Eliminar variables intermedias innecesarias**: si se pueden encadenar sin perder legibilidad, se encadenan.
- **No abstracciones por anticipado**: si el nuevo código solo resuelve un caso simple, se escribe simple. No se propone clase base ni helper porque «podría reutilizarse»; se abstrae cuando hay dos usos reales.
- **Un método puede cambiar su valor de retorno**: si los llamadores necesitan el resultado, pasa de `void` a devolverlo; no se crean funciones paralelas.
- **Escalable no es genérico**: se escala con la estructura de la arquitectura (un componente más, un servicio más, un marcador más en el expander), no adelantándose a necesidades que nadie pidió. Al agregar un marcador o un tipo de nodo se sigue «Cómo extender» de `scripts/CLAUDE.md`.

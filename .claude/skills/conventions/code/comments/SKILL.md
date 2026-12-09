---
name: convenciones/codigo/comentarios
description: Comentarios: explican el porqué, breves, sin referencias a actividades ni a otro código; lógica complicada con ejemplos y casos cubiertos; JSDoc solo en funciones no triviales. Recomendación, no obligatoria.
---

# Comentarios

El comentario explica el **por qué**, nunca el qué. El código ya dice qué hace; el comentario aporta la restricción no obvia, el contexto o la razón del workaround. Es la excepción: la mayoría del código no lleva comentarios.

**Reglas:**
- **Breve:** una línea, dos como máximo. Si necesitas un párrafo, el código no está claro: renómbralo o divídelo en vez de explicarlo. La única excepción es la lógica realmente complicada (ver [Lógica complicada](#lógica-complicada-ejemplos-y-casos-cubiertos)).
- **Solo explica**, y solo lo que el código no puede decir: una restricción no obvia, una razón técnica, un efecto sorprendente.
- **Sin referencias a actividades:** nada de folios (`DL-029`), tickets, fases, incrementos, «según el análisis», «como pide el requerimiento» ni «se agregó para…». Eso vive en el commit y en `.activities/`, no en el código.
- **Sin referencias a otro código:** no menciones por nombre otras funciones, clases, archivos o módulos («igual que `resolveNav`», «lo usa `source.ts`»). Se desactualizan al renombrar o mover y obligan a seguir el rastro. Si algo debe saberse, se dice con palabras del propio problema, no con rutas de código.
- **Sin historial ni narración:** nada de «antes hacía…», «nuevo», «se corrigió», «TODO de la actividad».
- Si un comentario describe qué hace la línea de abajo, bórralo.

```ts
// ✓ Restricción no obvia, en una línea
// Los mensajes de vfile no se muestran en el build, así que el aviso se imprime por consola.
console.warn(text);

// ✗ Describe lo obvio
// Recorre los enlaces del árbol
visit(tree, 'link', node => { ... });

// ✗ Referencia a la actividad y a otro código, y demasiado extenso
// DL-024: se agrega esta validación porque se pidió que, igual que lo hace
// resolveNav() y como se ve en separatorOf(), no se acepten nodos sin título.
if (!node.title) throw new Error('El nodo no tiene título.');

// ✓ Si el código ya lo dice, sin comentario
if (!node.title) throw new Error('El nodo no tiene título.');
```

## Lógica complicada: ejemplos y casos cubiertos

Cuando el código es complicado de verdad y no se puede simplificar (una expresión regular, un cálculo con varios supuestos, una regla con muchas ramas), el comentario puede extenderse para incluir **ejemplos concretos** y la **lista de casos que cubre**. Esto es lo único que justifica pasar de dos líneas.

- Primero intenta simplificar: nombres claros, early returns, dividir en pasos con nombre. Si aun así hace falta, comenta.
- Los ejemplos son **datos de entrada → resultado**, con valores realistas, no referencias a código.
- Los casos cubiertos se listan breves, uno por línea, incluidos los bordes que el código maneja (vacío, duplicado, sin dato).
- Las mismas prohibiciones aplican: sin folios de actividad, sin nombres de otras funciones o archivos, sin historial.

```ts
// ✓ Complicado: se explica con ejemplos y casos
// Convierte una ruta de enlace a la forma relativa que espera Fumadocs.
//   from "a/", to "a/flujo.mdx"  → "./flujo.mdx"
//   from "a/", to "b/intro.mdx"  → "../b/intro.mdx"
// Casos: mismo directorio (agrega "./"), directorio hermano (sube con "../").
const relativeUrl = (from: string, to: string) => { ... };

// ✓ Expresión regular: qué acepta y qué rechaza
// Enlace a un archivo de documentación, con ancla opcional.
//   Acepta: ../compra/flujo.mdx, flujo.md#estados
//   Rechaza: imagen.png, https://sitio.com/pagina
const FILE_LINK = /\.mdx?(#.*)?$/;
```

## JSDoc

Solo en funciones no triviales, cuando el tipo o el comportamiento no son obvios por el nombre. En TypeScript los tipos van en la firma y no se repiten en JSDoc; en los scripts `.js` del pipeline sí se documentan con `@param` y `@returns`. Los tipos de dependencias externas se referencian con `import()` para no importar el módulo solo por el tipo.

```js
/**
 * @param {string} backendPath ruta absoluta al repositorio hermano
 * @returns {{ title: string, sections: Array }}
 */
export function resolveNav(backendPath) { ... }
```

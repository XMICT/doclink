---
name: convenciones/codigo/errores
description: Manejo de errores en doclink: mensajes en español con contexto, relanzar añadiendo contexto, el punto de entrada captura y no relanza, y qué errores del pipeline abortan el setup y cuáles solo avisan. Obligatoria.
---

# Manejo de errores

**Errores con mensaje entendible.** El mensaje lo lee quien corre el build o quien usa la documentación: en español, claro, y dice qué falló, dónde y, si aplica, qué hacer. Se lanza siempre un `Error`, nunca un string suelto.

```js
// ✓ Dice qué, dónde y con qué valor
throw new Error(`page "${node.title}" → archivo no encontrado: ${out.file}`);
throw new Error(`Ciclo de fragmentos detectado: ${[...stack, fragPath].join(' → ')}`);

// ✗ Genérico: no ayuda a quien lo lee
throw new Error('Error en navegación');
```

## Qué rompe y qué solo avisa

Lo define `scripts/CLAUDE.md` («Comportamiento ante errores»); al tocar el pipeline se respeta esta división:

| Situación | Resultado |
|---|---|
| Backend no encontrado, fragmento de navegación o página MDX inexistente | Se **aborta** el setup (`process.exit(1)` o excepción) |
| Spec OpenAPI con error de expansión | El módulo se marca `failed` en el reporter y se omite; el setup **continúa** |
| Modelo no encontrado al expandir una asociación | Se omite en silencio |
| Enlace a `.md`/`.mdx` que no se puede resolver | **No rompe el build**: se deja el enlace y se avisa con `⚠ [enlaces]` (archivo, línea y corrección sugerida) |

Si el contenido del backend es lo que está mal, el error o el aviso dice **en qué archivo del backend** está, no solo en qué función de doclink se detectó. Un error nuevo del pipeline decide primero a cuál de las filas pertenece: aborta solo si seguir daría un sitio inconsistente.

## Relanzar con contexto

Cuando quien captura sabe algo que quien lanzó no sabe, se relanza añadiendo el contexto de la operación que falló.

```js
try {
  return await expandSpec(spec, backendPath, openapiDir);
} catch (err) {
  throw new Error(`No se pudo expandir el spec de "${id}". ${err.message}`);
}
```

## En el punto de entrada se captura y no se relanza

Un route handler o un componente de cliente no deja escapar el error: lo traduce a una respuesta o a un mensaje visible.

```ts
// Route handler
try {
  const results = await search(query);
  return Response.json(results);
} catch (error) {
  console.error('Fallo la búsqueda:', error);
  return Response.json({ error: 'No se pudo completar la búsqueda.' }, { status: 500 });
}
```

Un `catch` vacío solo se admite para ignorar una condición esperada y siempre lleva el porqué en una línea (`/* symlink roto */`).

# Comentarios y documentación

## El comentario explica el POR QUÉ, nunca el QUÉ

El código ya dice qué hace. El comentario aporta la restricción no obvia, el contexto de negocio, o la razón del workaround.

```js
// ✓ Explica una restricción no obvia del negocio
// El nombre de la base proviene de la configuración de conexión (no es input del usuario).
const baseDatos = config.database

// ✓ Explica por qué no se detiene el flujo
// Si no existe acción contable, no aplica el proceso.
// No debe ser impedimento para que la operación principal continúe.
if (!accion?.id_poliza) return

// ✗ Describe el QUÉ — ya es obvio por el código
// Obtiene las empresas y sucursales
const [empresas, sucursales] = await Promise.all([...])
```

## JSDoc en funciones no triviales

Se documenta cuando el tipo o el comportamiento no son obvios por el nombre. Los tipos de dependencias externas se referencian con `import()` para no importar el módulo solo por el tipo.

```js
/**
 * Gestiona la cancelación contable de un documento.
 * - Mismo periodo que la póliza: cancela y genera nueva póliza con los documentos vigentes.
 * - Periodo posterior: genera póliza de reversión.
 *
 * @param {{ documento: import('sequelize').Model, id_accion: number, id_user: number }} params
 * @param {{ transaction?: import('sequelize').Transaction }} options
 * @returns {Promise<Poliza>}
 */
static async cancel({ documento, id_accion, id_user }, options = {}) { ... }
```

| Tag | Cuándo |
|---|---|
| `@param` | Cuando el tipo o el significado no son obvios por el nombre |
| `@returns` | Cuando retorna algo distinto a `void` |
| `@type` | En cada propiedad de un schema de validación |
| `@override` | Al sobreescribir un método de la clase base |
| `@description` | Para comportamientos con múltiples ramas o reglas de negocio importantes |

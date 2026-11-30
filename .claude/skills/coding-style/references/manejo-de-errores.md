# Manejo de errores

## Errores de negocio como strings

Los errores de lógica de negocio se lanzan como strings en español, listos para mostrar al usuario. El mensaje incluye contexto suficiente para entender qué falló y por qué.

```js
// ✓ Mensaje específico con contexto
throw `No se encontró configuración de póliza para el módulo (${modelo.getNombre()}) con la acción (${accion.descripcion})`

// ✗ Mensaje genérico que no ayuda
throw 'Error de configuración'
```

## Errores de validación como objetos estructurados

Cuando el error corresponde a un campo específico del formulario o request, se lanza como array de objetos `{ field, message }`.

```js
throw [{ field: 'importe', message: 'El importe es requerido' }]
throw [
    { field: 'fecha_inicio', message: 'La fecha de inicio es requerida' },
    { field: 'fecha_fin',    message: 'La fecha de fin debe ser posterior a la de inicio' },
]
```

## Relanzar con contexto

Cuando se captura un error en un catch, se normaliza y se relanza añadiendo el contexto de la operación que falló.

```js
try {
    await generarPoliza(documento)
} catch (error) {
    const mensaje = normalizarError(error)
    throw `Error al generar la póliza de reversión. ${mensaje}.`
}
```

## En el punto de entrada (controlador o componente)

El catch en el punto de entrada nunca re-lanza: captura y responde o muestra el error al usuario.

```js
// Backend
try {
    const data = await MiUseCase.execute(params)
    responder(res, { success: true, data })
} catch (error) {
    responder(res, { success: false, data: error })
}

// Frontend
try {
    await guardarFactura(datos)
    notificar({ tipo: 'exito', mensaje: 'Factura guardada' })
} catch (error) {
    notificar({ tipo: 'error', mensaje: error })
}
```

# Principios fundamentales

Estas son las reglas que guían cada decisión de código. Cuando existe conflicto entre dos opciones, estos principios definen cuál elegir.

## Simplicidad ante todo

Si dos soluciones producen el mismo resultado, siempre se elige la más corta. El código que no existe no tiene bugs.

```js
// ✓ Directo
const nombre = persona.nombre ?? 'Sin nombre'

// ✗ Innecesariamente verboso
let nombre
if (persona.nombre !== null && persona.nombre !== undefined) {
    nombre = persona.nombre
} else {
    nombre = 'Sin nombre'
}
```

No se crean abstracciones, clases, helpers ni carpetas hasta que haya una necesidad real. Tres líneas repetidas no justifican un helper si cada contexto tiene matices distintos.

## Legibilidad sobre inteligencia

El código se lee muchas más veces de las que se escribe. Un nombre largo y claro siempre gana sobre uno corto y críptico.

```js
// ✓ Se entiende sin leer el cuerpo
async function obtenerEmpresasAccesiblesParaUsuario(userId) { ... }

// ✗ Requiere leer el cuerpo para entender qué hace
async function getEmps(id) { ... }
```

Nunca se sacrifica legibilidad para ahorrar líneas. Si un one-liner necesita un comentario para entenderse, es mejor escribirlo en dos líneas.

## Estructura consistente

Cada tipo de archivo tiene su lugar y su forma. La estructura no cambia de un archivo a otro. Cuando alguien abre un archivo, ya sabe dónde encontrar cada cosa porque todos los archivos del mismo tipo están organizados igual.

Esto aplica igual en frontend (components, hooks, services, utils) que en backend (controllers, use-cases, services, models).

## Reutilizar antes de crear

Antes de escribir código nuevo, primero se busca si ya existe algo que resuelva el problema, total o parcialmente. Si existe pero no encaja exactamente, se adapta o se generaliza. Solo cuando no hay nada aprovechable se escribe desde cero.

```js
// ✓ Reutilizar y adaptar la función existente
import { formatearFecha } from '@/utils/fecha'
const fechaVisible = formatearFecha(documento.fh_creacion, 'DD/MM/YYYY')

// ✗ Reimplementar lo mismo en cada componente/módulo
const fecha = new Date(documento.fh_creacion)
const dia = fecha.getDate().toString().padStart(2, '0')
const mes = (fecha.getMonth() + 1).toString().padStart(2, '0')
const anio = fecha.getFullYear()
const fechaVisible = `${dia}/${mes}/${anio}`
```

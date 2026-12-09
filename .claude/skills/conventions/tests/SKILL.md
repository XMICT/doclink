---
name: convenciones/tests
description: Cómo se prueba y verifica doclink: pruebas con `node --test` junto al código (`*.test.mjs` / `*.test.js`), cuándo una prueba nueva se justifica, qué debe afirmar, qué es código de terceros, y las verificaciones `npm run types:check` y `npm run build` contra un `BACKEND_REPO` de pruebas. No es una plantilla; la forma de cada prueba la decide quien la escribe.
---

# Pruebas y verificación

No hay `npm test` ni framework de pruebas: se usa el ejecutor nativo de Node (`node:test` con `node:assert/strict`). No hay base de datos que simular: doclink lee archivos del repositorio hermano y los transforma. No hay plantilla; cada prueba se arma a partir de las vecinas.

Pruebas existentes (úsalas como modelo):

| Archivo | Qué prueba |
|---|---|
| `scripts/nav/resolve-layout.test.js` | Árbol de navegación y `meta.json` generado |
| `scripts/openapi/expander.test.js` | Expansión de marcadores y `$ref` externos |
| `src/modules/docs/plugins/remark-validate-links.test.mjs` | Resolución, reescritura y avisos de enlaces |

## Dónde van y cómo se corren

Junto al archivo que prueban, con el mismo nombre más `.test.mjs` o `.test.js`. Se corren por archivo:

```bash
node --test scripts/openapi/expander.test.js
node --test src/modules/docs/plugins/remark-validate-links.test.mjs
node --test scripts/ src/modules/docs/plugins/     # todas las de esas carpetas
```

Corre primero el archivo de lo que tocaste y después el resto de las pruebas de su carpeta. Si el comando falla por el entorno (versión de Node, dependencias sin instalar), repórtalo con el error; no cambies la configuración para resolverlo.

## Reglas

### 1. Una prueba nueva solo si cubre algo que ninguna otra cubre

Busca antes si ya existe una que valide lo mismo: en el `*.test.*` del archivo y en el resto del repositorio por el nombre de la función y por el mensaje esperado.

| Lo que encuentras | Qué haces |
|---|---|
| Una prueba que ya valida exactamente lo mismo | No escribes otra |
| Una que valida algo parecido pero le falta tu caso | Agregas tu caso a esa prueba |
| Una que el cambio dejó desactualizada | La adaptas al comportamiento nuevo; no la borras para escribir otra |
| Nada que se le parezca | Escribes la nueva |

### 2. Una prueba afirma el efecto observable, por la función pública

Cada prueba entra por la función o el plugin que el resto del código usa (`expandSpec`, `resolveNav`, `resolveFileLink`, `remarkValidateLinks`) y afirma **todo** lo que la regla produce: el valor devuelto, el archivo o `meta.json` escrito, los avisos emitidos, el error lanzado con su mensaje. No se prueban funciones internas ni se espía cómo se llegó al resultado.

### 3. No se prueba código de terceros

Código de terceros es lo que vive en `node_modules` (Next.js, Fumadocs, `fumadocs-openapi`, `js-yaml`, remark, Joi, Sequelize cuando se introspecciona). Ya trae sus pruebas.

| Sí se prueba (es nuestro) | No se prueba (es de terceros) |
|---|---|
| Que el expander convierta un marcador `type: model` en el schema esperado | Que `js-yaml` parsee un YAML válido |
| Que el plugin reescriba una ruta física y avise de una inexistente | Que remark recorra los nodos `link` |
| Cómo reacciona nuestro código a un error de la librería | Que la librería lance ese error |

### 4. Ninguna prueba sobra

- **Un caso por rama o regla**, no por dato: el mismo camino con otros valores que no cambian el resultado es la misma prueba dos veces. Los límites sí cuentan (vacío, ciclo, archivo inexistente, ancla).
- **Una afirmación vive en una prueba.**
- **Cada capa prueba lo suyo:** lo que ya prueba el expander no se vuelve a probar a través del orquestador.

### 5. Estado de prueba fuera del repositorio

Los archivos de apoyo se crean en un directorio temporal (`fs.mkdtempSync(path.join(os.tmpdir(), 'doclink-…-'))`) y se borran con `t.after(...)`, como hacen las pruebas existentes. Una prueba no lee ni escribe `.generated/`, ni depende de que exista el repositorio hermano real.

## Verificación del cambio

| Comando | Cuándo | Qué comprueba |
|---|---|---|
| `node --test <archivo>` | Siempre que el cambio toque código con pruebas | Comportamiento del pipeline y de los plugins |
| `npm run types:check` | Siempre que el cambio toque `src/`, `source.config.ts` o tipos | `fumadocs-mdx` + `next typegen` + `tsc --noEmit` |
| `npm run build` | Cuando el cambio toque `scripts/`, `next.config.mjs`, `source.config.ts`, rutas, el render o los enlaces | Pipeline completo (`setup`) y `next build`; aquí aparecen los avisos `⚠ [enlaces]` y los errores del expander |

`npm run build` y `npm run setup` leen `../<BACKEND_REPO>`. Para verificar sin tocar el repositorio real, apunta `BACKEND_REPO` a un backend de pruebas: una carpeta hermana de doclink con `docs/index.json`, un `[modulo]/docs/nav.json`, algunas páginas `.mdx` y un `openapi.yaml` con los marcadores que quieras ejercitar. Se indica en `.env.local` (copia de `.env.template`) o por variable de entorno, y al terminar se restaura el valor original. `.env.local` no se versiona.

Un cambio de formato que consumen los repositorios hermanos (marcadores, nodos de navegación, enlaces) se verifica con el backend de pruebas, no solo con las pruebas unitarias; ver [`documentacion`](../documentacion/SKILL.md).

Si una verificación no se puede correr, se dice cuál y por qué; nunca se da por buena sin correrla.

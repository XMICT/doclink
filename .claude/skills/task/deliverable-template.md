# Plantilla — `DL-xxx-xx.md`

```markdown
---
titulo: <Escenario en menos de 50 caracteres>
tipo: <feature · bug · improvement · refactor>
modules:
  - <navigation · openapi · playground · pipeline · ai-chat · workflow>
relaciones:
  - tipo: blocked-by
    a: DL-xxx-xx
    nota: Por qué existe la relación.
---

## Intención

Qué problema había, a quién afectaba y qué se buscaba lograr. Es lo primero que necesita quien ve un cambio y no sabe por qué se hizo.

## Qué quedó

Lo que ahora puede hacer o deja de fallar quien usa el sistema, y dónde se ve (pantalla, ruta, comando, formato). Un punto por cambio.

## Decisiones

Las que explican por qué el código quedó así, con lo que se descartó y por qué. Omitir si no hubo.

## Fuera de alcance

Lo que no se hizo y podría esperarse. Omitir si no aplica.
```

## Reglas

- Se entiende sin abrir el código ni los documentos de `.work/`.
- Lenguaje de negocio; nombres de archivos o funciones solo cuando ayudan a ubicar algo.
- Nada de estado, fechas, commits ni PR: eso está en Linear y en git.
- Lo pendiente o las ideas nuevas no van aquí: se capturan con la skill `planning`.

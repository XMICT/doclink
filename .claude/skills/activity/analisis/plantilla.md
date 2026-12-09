# <ID> — Análisis

<Contexto en un párrafo de 3-5 líneas: qué existe hoy en el sistema, qué le falta para cumplir el requerimiento y qué entrega esta actividad.>

**Documentos relacionados:** <`NN-alcance.md` (plan por fases) — solo si existe. Omitir la línea si no hay ninguno.>

---

## Planteamiento

### El problema que resolvemos

<1-3 frases desde el punto de vista del usuario: qué no se puede hacer hoy y a quién le afecta.>

### El objetivo

<1-2 frases verificables: qué podrá hacer el usuario al cerrar la actividad.>

---

## Punto de partida

### De qué depende esta actividad

<Diagrama obligatorio si hay dependencias o actividades sucesoras (relaciones `depende-de` de `actividad.md`): muestra en qué punto de la cadena está esta actividad y cómo está cada una de las demás. Colorea por `estado` de la actividad con las clases de abajo; omite las que no uses.>

```mermaid
flowchart LR
    dl020["DL-020 · <nombre corto>"]:::hecha --> actual["<ID> · esta actividad"]:::actual
    dl022["DL-022 · <nombre corto>"]:::enDesarrollo --> actual
    actual --> dlxxx["DL-xxx-xx · <nombre corto>"]:::pendiente

    classDef hecha fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef enDesarrollo fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef actual fill:#dbeafe,stroke:#2563eb,stroke-width:3px,color:#1e3a8a
    classDef pendiente fill:#f3f4f6,stroke:#9ca3af,stroke-dasharray:4 3,color:#374151
```

<Leyenda en una línea: verde = liberada o en release · ámbar = en curso o en revisión · azul = esta actividad · gris punteado = pendiente.>

| Actividad | Qué aporta | ¿Se modifica? |
|-----------|------------|---------------|
| DL-xxx-xx | <qué se reutiliza de ella, en una línea> | No |
| DL-xxx-xx | <…> | Sí — <qué cambia, en una línea> (Decisión N) |

### Lo que el sistema ya resuelve

<Agrupado por funcionalidad, con los mismos nombres que usará *Qué se entrega* para que el lector compare lo que existe contra lo que se agrega. Un diagrama dentro de un grupo solo si aclara cómo funciona hoy.>

#### <Funcionalidad A>

- **<Capacidad existente>.** <Qué cubre y, si lo hay, el matiz que obliga a extenderla. 1-2 frases.>

#### <Funcionalidad B>

- **<Capacidad existente>.** <…>

---

## Qué se entrega

<Agrupado por funcionalidad, con los mismos nombres que *Lo que el sistema ya resuelve*. Cada grupo reúne sus entregables y, si lo necesita, un diagrama que explica la funcionalidad.>

### <Funcionalidad A>

- **<Entregable>** — <qué es, en una frase. Las reglas y el porqué viven en su decisión: (Decisión N).>

<Opcional — diagrama que explica la funcionalidad, solo si en prosa costaría más entenderla. Va al final del grupo, con una línea que diga qué muestra. Elige el tipo según lo que haya que explicar: `stateDiagram-v2` (estados y transiciones), `sequenceDiagram` (quién habla con quién, en qué orden), `flowchart` (decisiones y caminos) o `erDiagram` (cómo se relacionan los datos).>

```mermaid
flowchart TD
    A[<Paso o participante>] --> B[<Paso o participante>]
```

### <Funcionalidad B>

- **<Entregable>** — <…>

### Fuera de esta actividad

- **<Lo que el lector podría suponer incluido>** — <dónde vive: otro repositorio, otra actividad del objetivo, o se pospone (ver la decisión que lo descarta).>

---

## Decisiones sobre el requerimiento

<Un párrafo de una o dos frases con el balance: cuántos huecos se encontraron, cuántos quedaron resueltos y cuántos siguen pendientes. Omitir si hay dos huecos o menos.>

### Huecos encontrados

<Lo que se detectó en el requerimiento mismo (incoherencias, ambigüedades, una solución que no cubre la necesidad) o al contrastarlo con el sistema actual (algo que hoy no es posible, un camino no contemplado, un caso borde). Cada hueco se resuelve con una decisión, queda pendiente con quién decide o se descarta con su razón.>

#### Hueco 1 — <el hueco, en pocas palabras>

**Tipo:** <Incoherencia interna · Ambigüedad o criterio no verificable · Solución que no cubre la necesidad · Dependencia inexistente · Caminos alternos de entrada · Entorno y configuración · Contenido existente del backend · Errores y avisos del build · Rendimiento del build · Efecto en otros consumidores> · **Aborda:** <Comportamiento · Técnico>

**Qué encontramos:** <Lo que el requerimiento dice o no dice y, si aplica, lo que el sistema hace hoy. Cita la evidencia: el texto del requerimiento o el módulo/flujo concreto. 1-3 frases.>

**Por qué importa:** <Cómo podría fallar o quedar incompleta la implementación si no se resuelve. 1-2 frases.>

**Resolución:** <Decisión N · **Pendiente** — decide: <quién> · No aplica — por qué (para que nadie lo vuelva a abrir)>

### Decisiones

<Lo que se decidió sobre los huecos (incluido lo que se pospone para después y lo que otro equipo debe saber o hacer). Se ordenan de mayor a menor desviación: Alta, Media, Baja. Cada decisión lleva su catalogación: qué tanto se aparta del requerimiento y qué aborda.>

#### Decisión 1 — <la decisión, redactada como afirmación>

**Desviación:** <Alta · Media · Baja> · **Aborda:** <Comportamiento · Técnico> · **Resuelve:** Hueco <N> <(o "Sin hueco previo — <por qué surgió>")>

**Requerimiento:** <"cita textual de lo que pedía" · o "Sin contraparte en el requerimiento">

<Qué se decidió, en 1-3 frases de negocio.>

**Por qué:** <1-3 frases. Si contradice un criterio de aceptación o una regla explícita del requerimiento, dilo aquí con esas palabras.>

**Se descartó:** <Opcional — la alternativa razonable que no se eligió, o la idea que se pospone, y por qué, en una línea.>

// Carga y valida el registro de actividades de .activities/.
//
// El registro es un árbol de carpetas: épica → objetivo → actividad. La épica se llama con
// un nombre en kebab-case y el objetivo y la actividad con su folio; cada carpeta trae su
// nodo (epica.md, objetivo.md o actividad.md) con los metadatos en un bloque YAML al inicio
// y el texto del requerimiento debajo. El resto de los archivos de la carpeta son documentos
// numerados (01-analisis.md, 02-alcance.md…).
//
// Este archivo cumple dos funciones:
//   · Librería: .activities/index.js (npm run actividades) importa de aquí la carga, la
//     validación y el grafo. No toca git ni GitHub.
//   · Hook de Claude Code (PostToolUse sobre Edit y Write, ver .claude/settings.json): al
//     editar un archivo de .activities/ valida el registro y, si hay errores, termina con
//     código 2 para que Claude los reciba y los corrija antes de seguir.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';

export const NIVEL = {
  EPICA:     'epica',
  OBJETIVO:  'objetivo',
  ACTIVIDAD: 'actividad',
};

export const ESTADO = {
  PENDIENTE:   'pendiente',
  EN_CURSO:    'en-curso',
  EN_REVISION: 'en-revision',
  EN_RELEASE:  'en-release',
  LIBERADA:    'liberada',
  DESCARTADA:  'descartada',
};

export const TIPOS_ACTIVIDAD = ['feat', 'fix', 'refact', 'hotfix', 'chore', 'recovery'];
export const TIPOS_RELACION  = ['depende-de', 'corrige', 'reemplaza', 'relacionada'];
export const ARISTA_PARTE_DE = 'parte-de';

// Único archivo suelto permitido en la raíz de .activities/: el script que valida y resume el registro.
const ARCHIVO_INDEX = 'index.js';

const CAMPOS_COMUNES = ['id', 'titulo', 'nota', 'relaciones'];

const DEFINICION = {
  [NIVEL.EPICA]: {
    archivo:        'epica.md',
    patronFolio:    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    descripcionDe:  'un nombre en kebab-case (ej. mejoras-proyecto)',
    obligatorios:   ['id', 'titulo'],
    permitidos:     [...CAMPOS_COMUNES, 'inicio', 'cierre'],
    nivelHijo:      NIVEL.OBJETIVO,
  },
  [NIVEL.OBJETIVO]: {
    archivo:        'objetivo.md',
    patronFolio:    /^DL-\d{3}$/,
    descripcionDe:  'un folio DL-xxx',
    obligatorios:   ['id', 'titulo'],
    permitidos:     [...CAMPOS_COMUNES],
    nivelHijo:      NIVEL.ACTIVIDAD,
  },
  [NIVEL.ACTIVIDAD]: {
    archivo:        'actividad.md',
    patronFolio:    /^DL-\d{3}-\d{2}$/,
    descripcionDe:  'un folio DL-xxx-xx',
    obligatorios:   ['id', 'tipo', 'titulo', 'estado'],
    permitidos:     [...CAMPOS_COMUNES, 'tipo', 'estado', 'rama', 'pr', 'commits', 'version', 'inicio', 'cierre'],
    nivelHijo:      null,
  },
};

const PATRON_FOLIO_HIJO    = /^DL-/;
const PATRON_DOCUMENTO     = /^\d{2}-/;
const PATRON_FECHA         = /^\d{4}-\d{2}-\d{2}$/;
const PATRON_VERSION       = /^v\d+\.\d+\.\d+$/;
const PATRON_COMMIT        = /^[0-9a-f]{7,40}$/;
const PATRON_FRONTMATTER   = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

const ESTADOS_TERMINADOS   = [ESTADO.LIBERADA, ESTADO.DESCARTADA];
const ESTADOS_EN_PRODUCCION = [ESTADO.EN_RELEASE, ESTADO.LIBERADA];

// ── Lectura y escritura de un nodo ────────────────────────────────────────────

// JSON_SCHEMA evita que YAML convierta las fechas en objetos Date y los hashes
// numéricos en números: todo lo que parece fecha o hash se queda como texto.
const ESQUEMA_YAML = yaml.JSON_SCHEMA;

export function parsearNodo(texto) {
  const coincidencia = PATRON_FRONTMATTER.exec(texto);
  if (!coincidencia) throw new Error('falta el bloque de metadatos (---) al inicio del archivo');

  const datos = yaml.load(coincidencia[1], { schema: ESQUEMA_YAML });
  if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new Error('los metadatos deben ser un conjunto de campos «clave: valor»');
  }
  return { datos, descripcion: coincidencia[2].trim() };
}

export function serializarNodo(datos, descripcion) {
  const metadatos = yaml.dump(datos, { schema: ESQUEMA_YAML, lineWidth: -1, noRefs: true });
  return `---\n${metadatos}---\n\n${descripcion.trim()}\n`;
}

// ── Carga del árbol ───────────────────────────────────────────────────────────

export function cargarRegistro(raiz) {
  const registro = { raiz, nodos: [], porId: new Map(), errores: [], avisos: [] };

  if (!fs.existsSync(raiz)) {
    registro.errores.push(`No existe la carpeta del registro: ${raiz}`);
    return registro;
  }

  for (const entrada of listarEntradas(raiz)) {
    if (entrada.name === ARCHIVO_INDEX) continue;
    const ruta = path.join(raiz, entrada.name);
    if (entrada.isDirectory()) {
      cargarCarpeta(registro, ruta, NIVEL.EPICA, null);
    } else {
      registro.avisos.push(`${entrada.name}: archivo suelto en la raíz del registro; cada épica va en su carpeta (ej. mejoras-proyecto)`);
    }
  }

  return registro;
}

function listarEntradas(directorio) {
  return fs.readdirSync(directorio, { withFileTypes: true })
    .filter(entrada => !entrada.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function cargarCarpeta(registro, ruta, nivel, padre) {
  const definicion = DEFINICION[nivel];
  const nombre     = path.basename(ruta);
  const relativa   = path.relative(registro.raiz, ruta);

  if (!definicion.patronFolio.test(nombre)) {
    registro.errores.push(`${relativa}: el nombre de la carpeta no es ${definicion.descripcionDe}`);
    return;
  }
  if (nivel === NIVEL.ACTIVIDAD && !nombre.startsWith(`${padre.id}-`)) {
    registro.errores.push(`${relativa}: la actividad ${nombre} no corresponde al objetivo ${padre.id}`);
    return;
  }

  const archivoNodo = path.join(ruta, definicion.archivo);
  if (!fs.existsSync(archivoNodo)) {
    registro.errores.push(`${relativa}: falta ${definicion.archivo}`);
    return;
  }

  let leido;
  try {
    leido = parsearNodo(fs.readFileSync(archivoNodo, 'utf8'));
  } catch (error) {
    registro.errores.push(`${path.join(relativa, definicion.archivo)}: ${error.message}`);
    return;
  }

  const nodo = {
    id:          nombre,
    nivel,
    ruta:        relativa,
    archivo:     path.join(relativa, definicion.archivo),
    padre:       padre?.id ?? null,
    hijos:       [],
    datos:       leido.datos,
    descripcion: leido.descripcion,
    documentos:  [],
  };

  if (registro.porId.has(nodo.id)) {
    registro.errores.push(`${nodo.id}: el folio está duplicado (${registro.porId.get(nodo.id).ruta} y ${relativa})`);
    return;
  }
  registro.porId.set(nodo.id, nodo);
  registro.nodos.push(nodo);
  padre?.hijos.push(nodo.id);

  for (const entrada of listarEntradas(ruta)) {
    if (entrada.name === definicion.archivo) continue;

    const esCarpetaDeHijo = definicion.nivelHijo && entrada.isDirectory() && PATRON_FOLIO_HIJO.test(entrada.name);
    if (esCarpetaDeHijo) {
      cargarCarpeta(registro, path.join(ruta, entrada.name), definicion.nivelHijo, nodo);
      continue;
    }

    nodo.documentos.push(entrada.name);
    if (!PATRON_DOCUMENTO.test(entrada.name)) {
      registro.avisos.push(`${path.join(relativa, entrada.name)}: los documentos se numeran por orden de creación (01-nombre.md)`);
    }
  }
}

// ── Estado derivado ───────────────────────────────────────────────────────────

// La actividad guarda su estado; el objetivo y la épica lo calculan de sus actividades,
// para que dos ramas nunca tengan que editar el mismo archivo para mantenerlo al día.
export function calcularEstado(registro, id) {
  const nodo = registro.porId.get(id);
  if (nodo.nivel === NIVEL.ACTIVIDAD) return nodo.datos.estado;

  const estados = nodo.hijos.map(hijo => calcularEstado(registro, hijo));
  return resumirEstados(estados);
}

export function resumirEstados(estados) {
  const vigentes = estados.filter(estado => estado !== ESTADO.DESCARTADA);
  if (estados.length === 0)                                       return ESTADO.PENDIENTE;
  if (vigentes.length === 0)                                      return ESTADO.DESCARTADA;
  if (vigentes.every(estado => estado === ESTADO.LIBERADA))       return ESTADO.LIBERADA;
  if (vigentes.every(estado => estado === ESTADO.PENDIENTE))      return ESTADO.PENDIENTE;
  if (vigentes.every(estado => ESTADOS_EN_PRODUCCION.includes(estado))) return ESTADO.EN_RELEASE;
  return ESTADO.EN_CURSO;
}

export const estaTerminado = estado => ESTADOS_TERMINADOS.includes(estado);

// ── Validación (sin git) ──────────────────────────────────────────────────────

export function validarRegistro(registro) {
  const errores = [...registro.errores];
  const avisos  = [...registro.avisos];

  for (const nodo of registro.nodos) {
    validarCampos(nodo, errores);
    validarRelaciones(nodo, registro, errores);
    validarCoherencia(nodo, registro, avisos);
  }

  return { errores, avisos };
}

function validarCampos(nodo, errores) {
  const { id, nivel, datos } = nodo;
  const definicion = DEFINICION[nivel];

  if (nodo.descripcion === '') errores.push(`${id}: falta la descripción (el texto debajo de los metadatos)`);
  for (const campo of definicion.obligatorios) {
    if (datos[campo] === undefined) errores.push(`${id}: falta el campo «${campo}»`);
  }
  for (const campo of Object.keys(datos)) {
    if (!definicion.permitidos.includes(campo)) errores.push(`${id}: campo desconocido «${campo}» en ${definicion.archivo}`);
  }

  if (datos.id !== undefined && datos.id !== id) errores.push(`${id}: el id «${datos.id}» no coincide con el nombre de su carpeta`);
  if (datos.titulo !== undefined && (typeof datos.titulo !== 'string' || datos.titulo.trim() === '')) {
    errores.push(`${id}: el título debe ser un texto no vacío`);
  }
  if (datos.tipo !== undefined && !TIPOS_ACTIVIDAD.includes(datos.tipo)) errores.push(`${id}: tipo «${datos.tipo}» no válido`);
  if (datos.estado !== undefined && !Object.values(ESTADO).includes(datos.estado)) errores.push(`${id}: estado «${datos.estado}» no válido`);
  if (datos.version != null && !PATRON_VERSION.test(datos.version)) errores.push(`${id}: versión «${datos.version}» no válida`);
  if (datos.pr != null && !Number.isInteger(datos.pr)) errores.push(`${id}: el PR debe ser un número entero`);

  for (const campo of ['inicio', 'cierre']) {
    if (datos[campo] != null && !PATRON_FECHA.test(datos[campo])) errores.push(`${id}: ${campo} «${datos[campo]}» no es una fecha AAAA-MM-DD`);
  }
  if (datos.inicio && datos.cierre && datos.cierre < datos.inicio) errores.push(`${id}: la fecha de cierre es anterior a la de inicio`);

  if (datos.commits !== undefined) {
    if (!Array.isArray(datos.commits)) {
      errores.push(`${id}: «commits» debe ser una lista`);
    } else {
      for (const hash of datos.commits) {
        if (typeof hash !== 'string' || !PATRON_COMMIT.test(hash)) errores.push(`${id}: commit «${hash}» no es un hash válido`);
      }
    }
  }
}

function validarRelaciones(nodo, registro, errores) {
  const { id, datos } = nodo;
  if (datos.relaciones === undefined) return;
  if (!Array.isArray(datos.relaciones)) {
    errores.push(`${id}: «relaciones» debe ser una lista`);
    return;
  }

  const vistas = new Set();
  for (const relacion of datos.relaciones) {
    const etiqueta = `${id} → ${relacion?.a}`;
    if (relacion === null || typeof relacion !== 'object') {
      errores.push(`${id}: cada relación debe tener «tipo» y «a»`);
      continue;
    }
    if (!TIPOS_RELACION.includes(relacion.tipo)) errores.push(`${etiqueta}: tipo de relación «${relacion.tipo}» no válido`);
    if (!registro.porId.has(relacion.a))         errores.push(`${etiqueta}: el nodo ${relacion.a} no existe`);
    if (relacion.a === id)                       errores.push(`${etiqueta}: un nodo no puede relacionarse consigo mismo`);

    const clave = `${relacion.a}|${relacion.tipo}`;
    if (vistas.has(clave)) errores.push(`${etiqueta}: la relación «${relacion.tipo}» está duplicada`);
    vistas.add(clave);
  }
}

function validarCoherencia(nodo, registro, avisos) {
  const { id, nivel, datos } = nodo;

  if (nivel === NIVEL.OBJETIVO && nodo.hijos.length === 0) avisos.push(`${id}: el objetivo no tiene actividades`);
  if (nivel !== NIVEL.ACTIVIDAD) return;

  if (datos.estado === ESTADO.EN_REVISION && !datos.pr) avisos.push(`${id}: está en revisión pero no tiene PR propio`);
  if (ESTADOS_EN_PRODUCCION.includes(datos.estado) && !datos.cierre) avisos.push(`${id}: está ${datos.estado} pero no tiene fecha de cierre`);
}

// ── Grafo derivado ────────────────────────────────────────────────────────────

// Reconstruye el grafo consolidado (nodos y aristas) a partir del árbol. La pertenencia
// («parte-de») sale de las carpetas; el resto de relaciones, de cada nodo.
export function construirGrafo(registro) {
  const nodos = registro.nodos.map(nodo => {
    const { id: _id, relaciones: _relaciones, ...datos } = nodo.datos;
    return {
      id:          nodo.id,
      nivel:       nodo.nivel,
      tipo:        datos.tipo ?? nodo.nivel,
      padre:       nodo.padre,
      ...datos,
      estado:      calcularEstado(registro, nodo.id),
      descripcion: nodo.descripcion,
      documentos:  nodo.documentos,
    };
  });

  const aristas = [];
  for (const nodo of registro.nodos) {
    if (nodo.padre) aristas.push({ de: nodo.id, a: nodo.padre, tipo: ARISTA_PARTE_DE });
    for (const { tipo, a, nota } of nodo.datos.relaciones ?? []) {
      aristas.push({ de: nodo.id, a, tipo, ...(nota ? { nota } : {}) });
    }
  }

  return { nodos, aristas };
}

// ── Hook de Claude Code ───────────────────────────────────────────────────────

const RAIZ_PROYECTO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CODIGO_BLOQUEO = 2;

function estaDentro(carpeta, ruta) {
  const relativa = path.relative(carpeta, ruta);
  return relativa !== '' && !relativa.startsWith('..') && !path.isAbsolute(relativa);
}

// Recibe por stdin el JSON del evento; devuelve el código de salida del hook.
function ejecutarHook() {
  let evento;
  try {
    evento = JSON.parse(fs.readFileSync(0, 'utf8'));
  } catch {
    return 0;
  }

  const raiz    = path.join(RAIZ_PROYECTO, '.activities');
  const archivo = evento?.tool_input?.file_path;
  if (typeof archivo !== 'string' || !estaDentro(raiz, path.resolve(archivo))) return 0;

  const { errores } = validarRegistro(cargarRegistro(raiz));
  if (errores.length === 0) return 0;

  console.error(`El registro de actividades quedó con errores; corrígelos antes de continuar:\n${errores.map(error => `- ${error}`).join('\n')}`);
  return CODIGO_BLOQUEO;
}

const seEjecutaComoHook = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (seEjecutaComoHook) process.exit(ejecutarHook());

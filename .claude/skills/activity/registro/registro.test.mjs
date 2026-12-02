// node --test .claude/skills/activity/registro/registro.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  ESTADO, cargarRegistro, validarRegistro, calcularEstado, construirGrafo, parsearNodo, serializarNodo, resumirEstados,
} from './registro.js';

const actividad = (id, extra = {}) => ({ id, tipo: 'fix', titulo: `Actividad ${id}`, estado: ESTADO.LIBERADA, inicio: '2026-01-01', cierre: '2026-01-02', ...extra });

// Crea un registro de ejemplo en un directorio temporal. Cada entrada es [ruta, contenido].
function crearRegistro(archivos) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'registro-'));
  for (const [ruta, contenido] of archivos) {
    fs.mkdirSync(path.dirname(path.join(raiz, ruta)), { recursive: true });
    fs.writeFileSync(path.join(raiz, ruta), contenido);
  }
  return raiz;
}

const nodo = (datos, descripcion = 'Descripción.') => serializarNodo(datos, descripcion);

function registroBase(extra = []) {
  return crearRegistro([
    ['EP-01/epica.md',                          nodo({ id: 'EP-01', titulo: 'Épica uno' })],
    ['EP-01/DL-001/objetivo.md',                nodo({ id: 'DL-001', titulo: 'Objetivo uno' })],
    ['EP-01/DL-001/DL-001-01/actividad.md',     nodo(actividad('DL-001-01'))],
    ['EP-01/DL-001/DL-001-02/actividad.md',     nodo(actividad('DL-001-02', { estado: ESTADO.EN_CURSO }))],
    ...extra,
  ]);
}

const revisar = raiz => validarRegistro(cargarRegistro(raiz));

test('un nodo se escribe y se lee igual, sin convertir fechas ni hashes numéricos', () => {
  const datos = { id: 'DL-001-01', commits: ['1234567', '5651fdd'], inicio: '2026-12-01', version: 'v0.3.0', pr: 27 };
  const leido = parsearNodo(serializarNodo(datos, 'Texto del requerimiento.'));

  assert.deepEqual(leido.datos, datos);
  assert.equal(leido.descripcion, 'Texto del requerimiento.');
});

test('un archivo sin bloque de metadatos se rechaza con un mensaje claro', () => {
  assert.throws(() => parsearNodo('solo texto'), /bloque de metadatos/);
});

test('un registro bien formado carga sin errores ni avisos y arma la jerarquía por carpetas', () => {
  const registro = cargarRegistro(registroBase());
  const { errores, avisos } = validarRegistro(registro);

  assert.deepEqual(errores, []);
  assert.deepEqual(avisos, []);
  assert.deepEqual(registro.porId.get('EP-01').hijos, ['DL-001']);
  assert.deepEqual(registro.porId.get('DL-001').hijos, ['DL-001-01', 'DL-001-02']);
  assert.equal(registro.porId.get('DL-001-02').padre, 'DL-001');
});

test('el estado de objetivos y épicas se deriva de sus actividades', () => {
  const registro = cargarRegistro(registroBase());
  assert.equal(calcularEstado(registro, 'DL-001'), ESTADO.EN_CURSO);
  assert.equal(calcularEstado(registro, 'EP-01'), ESTADO.EN_CURSO);

  assert.equal(resumirEstados([]), ESTADO.PENDIENTE);
  assert.equal(resumirEstados([ESTADO.DESCARTADA]), ESTADO.DESCARTADA);
  assert.equal(resumirEstados([ESTADO.LIBERADA, ESTADO.DESCARTADA]), ESTADO.LIBERADA);
  assert.equal(resumirEstados([ESTADO.EN_RELEASE, ESTADO.LIBERADA]), ESTADO.EN_RELEASE);
  assert.equal(resumirEstados([ESTADO.PENDIENTE, ESTADO.PENDIENTE]), ESTADO.PENDIENTE);
  assert.equal(resumirEstados([ESTADO.PENDIENTE, ESTADO.LIBERADA]), ESTADO.EN_CURSO);
});

test('el id del nodo debe coincidir con el nombre de su carpeta', () => {
  const raiz = registroBase([['EP-01/DL-001/DL-001-01/actividad.md', nodo(actividad('DL-001-09'))]]);
  assert.match(revisar(raiz).errores.join('\n'), /DL-001-01: el id «DL-001-09» no coincide/);
});

test('una carpeta que no es un folio válido se reporta', () => {
  const raiz = registroBase([['EP-01/DL-1/objetivo.md', nodo({ id: 'DL-1', titulo: 'x' })]]);
  assert.match(revisar(raiz).errores.join('\n'), /EP-01\/DL-1: el nombre de la carpeta no es un folio DL-xxx/);
});

test('una actividad solo puede vivir bajo el objetivo de su folio', () => {
  const raiz = registroBase([['EP-01/DL-001/DL-002-01/actividad.md', nodo(actividad('DL-002-01'))]]);
  assert.match(revisar(raiz).errores.join('\n'), /la actividad DL-002-01 no corresponde al objetivo DL-001/);
});

test('un folio repetido en dos lugares es un error', () => {
  const raiz = registroBase([
    ['EP-02/epica.md',                      nodo({ id: 'EP-02', titulo: 'Otra' })],
    ['EP-02/DL-001/objetivo.md',            nodo({ id: 'DL-001', titulo: 'Repetido' })],
  ]);
  assert.match(revisar(raiz).errores.join('\n'), /DL-001: el folio está duplicado/);
});

test('falta el archivo del nodo', () => {
  const raiz = registroBase([['EP-01/DL-001/DL-001-03/01-analisis.md', 'notas']]);
  assert.match(revisar(raiz).errores.join('\n'), /DL-001-03: falta actividad\.md/);
});

test('campos obligatorios, desconocidos y valores fuera de formato se reportan', () => {
  const raiz = registroBase([[
    'EP-01/DL-001/DL-001-03/actividad.md',
    nodo({ id: 'DL-001-03', tipo: 'nuevo', titulo: 'x', estado: 'listo', inicio: '1/12/2026', commits: ['xyz'], prioridad: 'alta' }),
  ]]);
  const errores = revisar(raiz).errores.join('\n');

  assert.match(errores, /tipo «nuevo» no válido/);
  assert.match(errores, /estado «listo» no válido/);
  assert.match(errores, /inicio «1\/12\/2026» no es una fecha/);
  assert.match(errores, /commit «xyz» no es un hash válido/);
  assert.match(errores, /campo desconocido «prioridad»/);
});

test('un nodo sin descripción es un error', () => {
  const raiz = registroBase([['EP-01/DL-001/DL-001-03/actividad.md', serializarNodo(actividad('DL-001-03'), '')]]);
  assert.match(revisar(raiz).errores.join('\n'), /DL-001-03: falta la descripción/);
});

test('las relaciones deben apuntar a nodos que existen y no repetirse', () => {
  const relaciones = [
    { tipo: 'depende-de', a: 'DL-001-01' },
    { tipo: 'depende-de', a: 'DL-001-01' },
    { tipo: 'relacionada', a: 'DL-099-01' },
    { tipo: 'parte-de', a: 'EP-01' },
  ];
  const raiz = registroBase([['EP-01/DL-001/DL-001-03/actividad.md', nodo(actividad('DL-001-03', { relaciones }))]]);
  const errores = revisar(raiz).errores.join('\n');

  assert.match(errores, /DL-001-03 → DL-001-01: la relación «depende-de» está duplicada/);
  assert.match(errores, /DL-001-03 → DL-099-01: el nodo DL-099-01 no existe/);
  assert.match(errores, /tipo de relación «parte-de» no válido/);
});

test('los documentos sin número y los archivos sueltos en la raíz generan avisos, no errores', () => {
  const raiz = registroBase([
    ['EP-01/DL-001/DL-001-01/analisis.md',    'texto'],
    ['EP-01/DL-001/DL-001-01/01-alcance.md',  'texto'],
    ['notas.md',                              'suelto'],
  ]);
  const { errores, avisos } = revisar(raiz);

  assert.deepEqual(errores, []);
  assert.equal(avisos.length, 2);
  assert.match(avisos.join('\n'), /DL-001-01\/analisis\.md: los documentos se numeran/);
  assert.match(avisos.join('\n'), /notas\.md: archivo suelto/);
  assert.ok(!avisos.join('\n').includes('01-alcance'));
});

test('el grafo consolidado deriva «parte-de» de las carpetas y suma las relaciones de cada nodo', () => {
  const raiz = registroBase([[
    'EP-01/DL-001/DL-001-03/actividad.md',
    nodo(actividad('DL-001-03', { relaciones: [{ tipo: 'corrige', a: 'DL-001-01', nota: 'Arregla el bug' }] })),
  ]]);
  const grafo = construirGrafo(cargarRegistro(raiz));
  const aristas = grafo.aristas.map(({ de, a, tipo }) => `${de} ${tipo} ${a}`);

  assert.ok(aristas.includes('DL-001 parte-de EP-01'));
  assert.ok(aristas.includes('DL-001-03 parte-de DL-001'));
  assert.ok(aristas.includes('DL-001-03 corrige DL-001-01'));
  assert.equal(grafo.aristas.find(({ tipo }) => tipo === 'corrige').nota, 'Arregla el bug');
  assert.equal(grafo.nodos.find(({ id }) => id === 'EP-01').estado, ESTADO.EN_CURSO);
  assert.equal(grafo.nodos.find(({ id }) => id === 'DL-001-01').tipo, 'fix');
});

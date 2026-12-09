// Valida el registro de actividades (.activities/) y muestra un resumen del proyecto.
//
//   npm run actividades                → validación + resumen
//   npm run actividades -- --todas     → incluye lo liberado o descartado en el árbol
//   npm run actividades -- --github    → además compara el estado de cada PR con GitHub (requiere gh)
//   npm run actividades -- --json      → imprime el grafo consolidado (nodos y aristas) en vez del resumen
//
// Termina con código 1 si hay errores; los avisos no fallan.

import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import {
  NIVEL, ESTADO, cargarRegistro, validarRegistro, calcularEstado, construirGrafo, estaTerminado,
} from '../.claude/hooks/registro.js';

const ROOT          = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ACTIVIDADES   = path.join(ROOT, '.activities');
const RAMAS_PRODUCCION = ['origin/main', 'main'];
const GH_LIMITE_PRS = 500;

// Estado esperado de la actividad según el estado de su PR en GitHub.
const ESTADOS_SEGUN_PR = {
  OPEN:           [ESTADO.EN_CURSO, ESTADO.EN_REVISION],
  CLOSED:         [ESTADO.DESCARTADA],
  MERGED_main:    [ESTADO.LIBERADA],
  MERGED_release: [ESTADO.EN_RELEASE, ESTADO.LIBERADA],
};

const ICONO_ESTADO = {
  [ESTADO.PENDIENTE]:   { icono: '·', color: 'gray'   },
  [ESTADO.EN_CURSO]:    { icono: '◐', color: 'yellow' },
  [ESTADO.EN_REVISION]: { icono: '◑', color: 'cyan'   },
  [ESTADO.EN_RELEASE]:  { icono: '◕', color: 'blue'   },
  [ESTADO.LIBERADA]:    { icono: '●', color: 'green'  },
  [ESTADO.DESCARTADA]:  { icono: '✗', color: 'gray'   },
};

const usarColor = process.stdout.isTTY && !process.env.NO_COLOR;
const PALETA = {
  reset: '\x1b[0m', dim: '\x1b[2m', bold: '\x1b[1m',
  green: '\x1b[32m', cyan: '\x1b[36m', yellow: '\x1b[33m', blue: '\x1b[34m', red: '\x1b[31m', gray: '\x1b[90m',
};
const c = usarColor ? PALETA : Object.fromEntries(Object.keys(PALETA).map(k => [k, '']));

// ── Git / GitHub ──────────────────────────────────────────────────────────────

function git(args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return null;
  }
}

const existeCommit   = hash => git(['cat-file', '-e', `${hash}^{commit}`]) !== null;
const estaEnRama     = (hash, rama) => git(['merge-base', '--is-ancestor', hash, rama]) !== null;
const ramaProduccion = RAMAS_PRODUCCION.find(rama => git(['rev-parse', '--verify', '--quiet', rama]) !== null);

function obtenerPrsDeGithub() {
  try {
    const salida = execFileSync(
      'gh',
      ['pr', 'list', '--state', 'all', '--limit', String(GH_LIMITE_PRS), '--json', 'number,state,baseRefName,title'],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
    );
    return JSON.parse(salida.toString());
  } catch (error) {
    throw `No se pudo consultar GitHub con gh. ${error.stderr?.toString().trim() || error.message}`;
  }
}

const actividadesDe = registro => registro.nodos.filter(nodo => nodo.nivel === NIVEL.ACTIVIDAD);

function validarGit(registro) {
  const errores = [];
  const avisos  = [];
  if (!ramaProduccion) avisos.push(`No se encontró la rama ${RAMAS_PRODUCCION.join(' ni ')}; se omite la comparación con producción`);

  for (const { id, datos } of actividadesDe(registro)) {
    const { estado, commits = [] } = datos;
    const inexistentes = commits.filter(hash => !existeCommit(hash));
    for (const hash of inexistentes) errores.push(`${id}: el commit ${hash} no existe en el repositorio`);
    if (!ramaProduccion || inexistentes.length > 0 || commits.length === 0) continue;

    const fueraDeProduccion = commits.filter(hash => !estaEnRama(hash, ramaProduccion));
    if (estado === ESTADO.LIBERADA && fueraDeProduccion.length > 0) {
      avisos.push(`${id}: está liberada pero ${fueraDeProduccion.join(', ')} no está en ${ramaProduccion}`);
    }
    if (estado === ESTADO.EN_RELEASE && fueraDeProduccion.length === 0) {
      avisos.push(`${id}: todos sus commits ya están en ${ramaProduccion}; puede marcarse como liberada`);
    }
  }

  return { errores, avisos };
}

function validarGithub(registro) {
  const avisos = [];
  const prs = obtenerPrsDeGithub();
  const prsPorNumero = new Map(prs.map(pr => [pr.number, pr]));
  const prsRegistrados = new Set(actividadesDe(registro).map(({ datos }) => datos.pr).filter(Boolean));

  for (const { id, datos } of actividadesDe(registro)) {
    const { estado, pr: numero } = datos;
    if (!numero) continue;
    const pr = prsPorNumero.get(numero);
    if (!pr) {
      avisos.push(`${id}: el PR #${numero} no existe en GitHub`);
      continue;
    }
    const clave = pr.state === 'MERGED' ? `MERGED_${pr.baseRefName}` : pr.state;
    const esperados = ESTADOS_SEGUN_PR[clave];
    if (esperados && !esperados.includes(estado)) {
      const estadoPr = pr.state === 'MERGED' ? `integrado en ${pr.baseRefName}` : pr.state.toLowerCase();
      avisos.push(`${id}: el PR #${numero} está ${estadoPr}, se esperaba estado ${esperados.join(' o ')} (actual: ${estado})`);
    }
  }

  for (const pr of prs.filter(pr => !prsRegistrados.has(pr.number))) {
    avisos.push(`PR #${pr.number} (${pr.state.toLowerCase()}) no tiene actividad: ${pr.title}`);
  }

  return avisos;
}

// ── Resumen ───────────────────────────────────────────────────────────────────

function formatearEstado(estado) {
  const { icono, color } = ICONO_ESTADO[estado] ?? { icono: '?', color: 'red' };
  return `${c[color]}${icono} ${estado.padEnd(11)}${c.reset}`;
}

function formatearActividad({ id, datos }) {
  const referenciaPr = datos.pr ? `#${datos.pr}` : '';
  return `${c.bold}${id}${c.reset} ${datos.tipo.padEnd(7)} ${formatearEstado(datos.estado)} ${c.dim}${referenciaPr.padEnd(4)}${c.reset} ${datos.titulo}`;
}

function imprimirResumen(registro, { mostrarTodas }) {
  const nodosDe  = nivel => registro.nodos.filter(nodo => nodo.nivel === nivel);
  const hijosDe  = nodo => nodo.hijos.map(id => registro.porId.get(id));
  const estadoDe = nodo => calcularEstado(registro, nodo.id);
  const estaOculto = nodo => !mostrarTodas && estaTerminado(estadoDe(nodo));
  const aristas  = construirGrafo(registro).aristas.length;

  const actividades = nodosDe(NIVEL.ACTIVIDAD);
  console.log(`\n${c.bold}Actividades${c.reset}`);
  console.log(`${c.dim}${actividades.length} actividades · ${nodosDe(NIVEL.OBJETIVO).length} objetivos · ${nodosDe(NIVEL.EPICA).length} épicas · ${aristas} relaciones${c.reset}\n`);

  for (const estado of Object.values(ESTADO)) {
    const total = actividades.filter(nodo => nodo.datos.estado === estado).length;
    if (total > 0) console.log(`  ${formatearEstado(estado)} ${String(total).padStart(3)}`);
  }
  console.log('');

  for (const epica of nodosDe(NIVEL.EPICA)) {
    console.log(`${c.bold}${epica.id} ${epica.datos.titulo}${c.reset} ${formatearEstado(estadoDe(epica))}`);

    const objetivos = hijosDe(epica);
    const visibles  = objetivos.filter(objetivo => !estaOculto(objetivo));
    const ocultos   = objetivos.length - visibles.length;

    for (const objetivo of visibles) {
      console.log(`  ${c.bold}${objetivo.id}${c.reset} ${formatearEstado(estadoDe(objetivo))} ${objetivo.datos.titulo}`);
      const lineas = hijosDe(objetivo).filter(actividad => mostrarTodas || !estaTerminado(actividad.datos.estado)).map(formatearActividad);
      lineas.forEach((linea, i) => console.log(`    ${i === lineas.length - 1 ? '└─' : '├─'} ${linea}`));
    }
    if (ocultos > 0) console.log(`  ${c.dim}${ocultos} objetivos liberados o descartados (--todas para verlos)${c.reset}`);
    console.log('');
  }
}

function imprimirLista(titulo, color, elementos) {
  if (elementos.length === 0) return;
  console.log(`${c[color]}${c.bold}${titulo} (${elementos.length})${c.reset}`);
  for (const elemento of elementos) console.log(`  ${c[color]}•${c.reset} ${elemento}`);
  console.log('');
}

// ── Punto de entrada ──────────────────────────────────────────────────────────

function main() {
  const argumentos   = new Set(process.argv.slice(2));
  const mostrarTodas = argumentos.has('--todas');
  const conGithub    = argumentos.has('--github');
  const comoJson     = argumentos.has('--json');

  const registro  = cargarRegistro(ACTIVIDADES);
  const resultado = validarRegistro(registro);
  const resultadoGit = validarGit(registro);
  const errores = [...resultado.errores, ...resultadoGit.errores];
  const avisos  = [...resultado.avisos, ...resultadoGit.avisos];

  if (conGithub) {
    try {
      avisos.push(...validarGithub(registro));
    } catch (error) {
      avisos.push(String(error));
    }
  }

  if (comoJson) {
    console.log(JSON.stringify(construirGrafo(registro), null, 2));
    for (const error of errores) console.error(`error: ${error}`);
    process.exit(errores.length > 0 ? 1 : 0);
  }

  imprimirResumen(registro, { mostrarTodas });
  imprimirLista('Avisos', 'yellow', avisos);
  imprimirLista('Errores', 'red', errores);

  if (errores.length > 0) process.exit(1);
  console.log(`${c.green}✓ El registro es válido${c.reset}${conGithub ? '' : ` ${c.dim}(usa --github para comparar con los PRs)${c.reset}`}\n`);
}

main();

/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, VIGENCIA, vencePatente, venceDiseno, renovMarca, sumaMeses, patentable, infringe, esNovedosa, nInfringen, nIndependientes, precisionPct, recallPct, f1Pct, uneO, ultimoMesVisible, margenBrutoPct, equilibrioUd, beneficio, runway, ltvEur, postMoney, pctInversor, dilucion, vpn};', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · formas de protección */
const NOMB = {solucion: 'Patent', nombre: 'Trade mark', aspecto: 'Registered design', texto: 'Copyright', saber: 'Trade secret'}, ak = new Set();
ok(bucle(150, sd => { const r = gen('tipos', 'pre', sd), k = r.data.k; ak.add(k); return r.opc[r.ok].en === NOMB[k] && new Set(r.opc.map(o => o.en)).size === 5; }) && ak.size === 5, 'tipos: cada activo lleva su figura de protección (salen los cinco)');
ok(bucle(200, sd => { const r = gen('tipos', 'vigpat', sd); return r.ok === r.data.y + 20 && typeof r.a[0] === 'string'; }) && bucle(200, sd => { const r = gen('tipos', 'vigdis', sd); return r.ok === r.data.y + 25; }), 'tipos: patente 20 años y diseño hasta 25 años desde la solicitud');
ok(bucle(200, sd => { const r = gen('tipos', 'renov', sd), N = r.data.N; return N <= 10 * (r.ok + 1) && N > 10 * r.ok; }), 'tipos: las renovaciones de 10 años cubren el tiempo pedido y no sobra una');
ok(bucle(200, sd => { const r = gen('tipos', 'publica', sd), d = r.data, i = d.y * 12 + d.mes - 1 + 18; return r.ok === Math.floor(i / 12); }), 'tipos: la publicación es 18 meses después de la solicitud');
const cv = new Set(); ok(bucle(300, sd => { const r = gen('tipos', 'criterios', sd), d = r.data; cv.add(r.ok); return r.ok === (d.nov && d.inv && d.ind && !d.div); }) && cv.size === 2, 'tipos: patentable solo con las tres condiciones y sin divulgación previa (salen los dos casos)');
/* 2 · reivindicaciones */
ok(bucle(150, sd => { const r = gen('anal', 'pre', sd); return r.opc[r.ok].en.startsWith('It becomes broader') && new Set(r.opc.map(o => o.en)).size === 4; }), 'reivindicaciones: quitar un elemento amplía el alcance');
const iv = new Set(), nv = new Set(); ok(bucle(300, sd => { const r = gen('anal', 'infr', sd), d = r.data; iv.add(r.ok); return r.ok === d.c.every(x => d.p.includes(x)); }) && iv.size === 2 && bucle(300, sd => { const r = gen('anal', 'novel', sd), d = r.data; nv.add(r.ok); return r.ok === !d.c.every(x => d.d.includes(x)); }) && nv.size === 2, 'reivindicaciones: regla de todos los elementos y novedad frente a un documento (salen los dos casos)');
ok(bucle(200, sd => { const r = gen('anal', 'indep', sd), refs = r.data.refs; return r.ok === refs.filter(x => x === 0).length && refs[0] === 0 && r.ok >= 1 && refs.some(x => x > 0); }) && bucle(200, sd => { const r = gen('anal', 'cuenta', sd), d = r.data; return r.ok === d.P.filter(p => d.c.every(x => p.includes(x))).length; }), 'reivindicaciones: independientes y productos que infringen');
/* 3 · búsqueda de patentes */
ok(bucle(150, sd => { const r = gen('busq', 'pre', sd); return r.opc[r.ok].en === 'It decreases or stays the same' && new Set(r.opc.map(o => o.en)).size === 4; }), 'búsqueda: con Y los resultados no aumentan');
ok(bucle(200, sd => { const r = gen('busq', 'prec', sd), d = r.data; return cerca(r.ok, d.tp / d.n * 100, 1e-9) && d.tp < d.n; }) && bucle(200, sd => { const r = gen('busq', 'rec', sd), d = r.data; return cerca(r.ok, d.tp / d.R * 100, 1e-9) && d.tp < d.R; }), 'búsqueda: precisión y exhaustividad');
ok(bucle(200, sd => { const r = gen('busq', 'f1b', sd), d = r.data; return cerca(r.ok, 2 * d.P * d.R / (d.P + d.R), 1e-9) && r.ok <= Math.max(d.P, d.R) && r.ok >= Math.min(d.P, d.R); }) && bucle(200, sd => { const r = gen('busq', 'or', sd), d = r.data; return r.ok === d.a + d.b - d.c && r.ok >= Math.max(d.a, d.b) && d.c < Math.min(d.a, d.b); }), 'búsqueda: F1 entre la precisión y la exhaustividad; A O B = A + B − A Y B');
ok(bucle(200, sd => { const r = gen('busq', 'visib', sd), d = r.data, i = d.y * 12 + d.mes - 1 - 18; return r.ok === Math.floor(i / 12); }), 'búsqueda: el retraso de publicación es de 18 meses');
/* 4 · plazos */
ok(bucle(150, sd => { const r = gen('plazo', 'pre', sd); return r.opc[r.ok].en === '12 months' && new Set(r.opc.map(o => o.en)).size === 4 && r.solA[1] === 12 - r.data.m; }), 'plazos: el derecho de prioridad dura 12 meses');
ok(bucle(200, sd => { const r = gen('plazo', 'pub', sd), d = r.data; return r.ok === ((d.mes - 1 + 18) % 12) + 1; }) && bucle(200, sd => { const r = gen('plazo', 'nac', sd), d = r.data; return r.ok === Math.floor((d.y * 12 + d.mes - 1 + 30) / 12); }), 'plazos: publicación a los 18 meses y fase nacional a los 30');
ok(bucle(200, sd => { const r = gen('plazo', 'resumen', sd); return r.ok === r.data.w - 150 && r.ok > 0; }) && bucle(200, sd => { const r = gen('plazo', 'quedan', sd); return r.ok === 12 - r.data.x && r.ok >= 1; }), 'plazos: límite del resumen y meses que quedan de prioridad');
/* 5 · finanzas I */
ok(bucle(150, sd => { const r = gen('fin1', 'pre', sd); return r.opc[r.ok].en === 'It also doubles' && Math.abs(r.numeros[1] - 2 * r.numeros[0]) <= 1 && new Set(r.opc.map(o => o.en)).size === 4; }), 'finanzas I: con el mismo margen por unidad, duplicar los costes fijos duplica el equilibrio');
ok(bucle(200, sd => { const r = gen('fin1', 'mb', sd), d = r.data; return cerca(r.ok, (d.P - d.c) / d.P * 100, 1e-9) && r.ok > 0; }) && bucle(200, sd => { const r = gen('fin1', 'pe', sd), d = r.data; const q = r.ok; return q * (d.P - d.cv) >= d.F && (q - 1) * (d.P - d.cv) < d.F; }), 'finanzas I: margen bruto y primer número entero de unidades que cubre los costes fijos');
ok(bucle(200, sd => { const r = gen('fin1', 'bene', sd), d = r.data; return cerca(r.ok, d.q * (d.P - d.cv) - d.F, 1e-9); }) && bucle(200, sd => { const r = gen('fin1', 'runway', sd), d = r.data; return cerca(r.ok, d.caja / (d.g - d.ing), 1e-9) && d.g > d.ing; }), 'finanzas I: beneficio y tiempo de caja');
ok(bucle(200, sd => { const r = gen('fin1', 'ltv', sd), d = r.data; return cerca(r.ok, d.arpu * d.mg / 100 / (d.ch / 100) / d.cac, 1e-9); }), 'finanzas I: LTV/CAC');
/* 6 · finanzas II */
ok(bucle(150, sd => { const r = gen('fin2', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It decreases' && r.numeros[1] < r.numeros[0] && d.p2 > d.p1; }), 'finanzas II: con la misma inversión, una valoración previa mayor reduce el porcentaje del inversor');
ok(bucle(200, sd => { const r = gen('fin2', 'post', sd), d = r.data; return cerca(r.ok, d.pre + d.inv, 1e-9); }) && bucle(200, sd => { const r = gen('fin2', 'pct', sd), d = r.data; return cerca(r.ok, d.inv / (d.pre + d.inv) * 100, 1e-9) && r.ok > 0; }) && bucle(200, sd => { const r = gen('fin2', 'dilu', sd), d = r.data; return cerca(r.ok, d.f0 * (1 - d.nw / 100), 1e-9) && r.ok < d.f0; }), 'finanzas II: valoración posterior, porcentaje del inversor y dilución');
ok(bucle(200, sd => { const r = gen('fin2', 'vpn', sd), d = r.data; let s = -d.I; for (let t = 1; t <= d.n; t++) s += d.F / (1 + d.tasa / 100) ** t; return cerca(r.ok, s, 1e-6); }) && bucle(200, sd => { const r = gen('fin2', 'payback', sd), d = r.data; return cerca(r.ok, d.I / d.F, 1e-12); }), 'finanzas II: el VAN descuenta cada flujo anual y el plazo simple es inversión / flujo');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('tipos', {}, null, ahora); ok(e1.pl === 'vigpat' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'tipos.vigpat': {caja: 3, ts: ahora}, 'tipos.vigdis': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('tipos', caj, 'vigdis', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('tipos', {'tipos.vigpat': {caja: 2, ts: ahora}, 'tipos.vigdis': {caja: 2, ts: ahora}, 'tipos.renov': {caja: 2, ts: ahora}, 'tipos.publica': {caja: 2, ts: ahora}, 'tipos.criterios': {caja: 1, ts: ahora - 3 * 864e5}}, 'vigpat', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'tipos.vigdis', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({tipos: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, anal: {pre: {ok: true}, post: [{ok: true}]}, fin2: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8713-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'tipos', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['vigpat', 1], ['vigdis', 1], ['renov', 0]]), reg('b', [['vigpat', 1], ['vigdis', 0], ['renov', 0]]), reg('c', [['vigpat', 0], ['vigdis', 0], ['renov', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['tipos.renov'].p === 0 && ag.items['tipos.vigpat'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'tipos.renov') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.tipos.retos.vigpat.enun.pt = ''; copia.anal.retos.infr.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('vigpat.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);

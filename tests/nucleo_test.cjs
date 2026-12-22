/* Pruebas de la lógica pura de umh8713:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (vigencias del sistema europeo de propiedad industrial, regla de todos los elementos, precisión y exhaustividad, punto de equilibrio, LTV/CAC, valoración y dilución, VAN y TIR). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;


/* 1 · formas de protección y duración */
ok(N.vencePatente(2021) === 2041 && N.venceDiseno(2020) === 2045 && N.anosMarca(0) === 10 && N.anosMarca(2) === 30, 'vigencias: patente 20 años, diseño hasta 25, marca 10 años por periodo');
ok(N.renovMarca(10) === 0 && N.renovMarca(11) === 1 && N.renovMarca(35) === 3 && N.renovMarca(40) === 3, 'renovaciones de marca necesarias para cubrir N años');
ok(N.patentable(true, true, true, false) && !N.patentable(true, true, true, true) && !N.patentable(false, true, true, false) && !N.patentable(true, false, true, false) && !N.patentable(true, true, false, false), 'patentable: novedad, actividad inventiva, aplicación industrial y sin divulgación previa');
ok(N.recomienda('solucion') === 'patente' && N.recomienda('nombre') === 'marca' && N.recomienda('aspecto') === 'diseno' && N.recomienda('texto') === 'autor' && N.recomienda('saber') === 'secreto', 'cada activo lleva su figura');
/* 2 · reivindicaciones */
ok(N.infringe([0, 1], [0, 1, 2]) && !N.infringe([0, 3], [0, 1, 2]) && N.esNovedosa([0, 1, 2], [[0, 1], [0, 2]]) && !N.esNovedosa([0, 1], [[0, 1, 2]]), 'regla de todos los elementos: infracción y novedad');
ok(N.nInfringen([0, 1], [[0, 1], [0, 2], [0, 1, 2]]) === 2 && N.nIndependientes([0, 1, 0, 2]) === 2, 'recuentos de productos que infringen y reivindicaciones independientes');
const sc = [1, 2, 3, 4, 5, 6].map(k => N.simulaClaims(k, 'a')); ok(sc.every((s, i) => i === 0 || s.nInf <= sc[i - 1].nInf), 'añadir elementos a una reivindicación nunca aumenta el número de productos que la infringen');
/* 3 · búsqueda */
const db = N.simulaBusqueda(3), h2 = N.buscaDocs(db, [0, 1], 'AND'), h2o = N.buscaDocs(db, [0, 1], 'OR');
ok(db.length === 80 && h2.length <= h2o.length && N.buscaDocs(db, [0, 1, 2], 'AND').length <= h2.length && N.buscaDocs(db, [], 'AND').length === 0, 'búsqueda: Y estrecha y O ensancha');
const mt = N.metricasBusqueda(db, h2); ok(cerca(mt.rec, 100, 1e-9) && mt.prec > 0 && mt.prec <= 100, 'búsqueda: con Y en las dos ideas se recuperan todos los relevantes');
ok(N.precisionPct(30, 40) === 75 && N.recallPct(8, 10) === 80 && cerca(N.f1Pct(75, 50), 60, 1e-9) && N.uneO(30, 20, 5) === 45, 'precisión, exhaustividad, F1 y unión');
ok(JSON.stringify(N.ultimoMesVisible(2025, 12)) === JSON.stringify({anio: 2024, mes: 6}), 'retraso de publicación de 18 meses');
/* 4 · plazos */
ok(JSON.stringify(N.sumaMeses(2024, 12, 18)) === JSON.stringify({anio: 2026, mes: 6}) && JSON.stringify(N.sumaMeses(2026, 3, 12)) === JSON.stringify({anio: 2027, mes: 3}), 'sumar meses cruzando años');
ok(N.PLAZOS.prioridad === 12 && N.PLAZOS.publicacion === 18 && N.PLAZOS.fasenacional === 30 && N.MAX_RESUMEN === 150 && N.palabrasSobran(180) === 30 && N.palabrasSobran(100) === 0, 'plazos y límite del resumen');
/* 5 · finanzas I */
ok(cerca(N.margenBrutoPct(40, 12), 70, 1e-9) && N.equilibrioUd(50000, 25, 10) === 3334 && N.equilibrioUd(100, 10, 10) === Infinity && cerca(N.beneficio(5000, 40, 12, 50000), 90000, 1e-9), 'margen bruto, punto de equilibrio y beneficio');
ok(cerca(N.runway(200000, N.quemaMensual(30000, 8000)), 200000 / 22000, 1e-9) && N.runway(1000, 0) === Infinity, 'tiempo de caja = caja / quema');
ok(cerca(N.ltvEur(30, 60, 5), 360, 1e-9) && cerca(N.ratioLtvCac(360, 120), 3, 1e-9) && N.ratioSano(3) && !N.ratioSano(2.9) && cerca(N.cacEur(20000, 400), 50, 1e-9), 'LTV, CAC y criterio LTV/CAC ≥ 3');
/* 6 · finanzas II */
ok(N.postMoney(4, 1) === 5 && N.pctInversor(4, 1) === 20 && cerca(N.dilucion(60, 20), 48, 1e-9) && cerca(N.preDesdePct(1, 20), 4, 1e-9), 'valoración posterior, porcentaje del inversor, dilución y valoración inversa');
const fl = N.flujosAnual(100, 40, 4); ok(cerca(N.vpn(fl, 10), 26.79, 0.01) && cerca(N.paybackAnios(fl), 2.5, 1e-9) && cerca(N.tir(fl), 21.86, 0.05) && cerca(N.vpn(fl, 0), 60, 1e-9), 'VAN, plazo de recuperación y TIR');
ok(N.tir(N.flujosAnual(100, 0, 3)) === null && N.paybackAnios(N.flujosAnual(100, 10, 3)) === Infinity, 'TIR sin solución y recuperación imposible');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);

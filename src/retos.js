/* ══ Retos de los 6 laboratorios de umh8713: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {tipos: ['vigpat', 'vigdis', 'renov', 'publica', 'criterios'], anal: ['infr', 'novel', 'indep', 'cuenta'], busq: ['prec', 'rec', 'f1b', 'or', 'visib'],
  plazo: ['pub', 'nac', 'resumen', 'quedan'], fin1: ['mb', 'pe', 'bene', 'runway', 'ltv'], fin2: ['post', 'pct', 'dilu', 'vpn', 'payback']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {tipos: _tm('A1', PLANTILLAS.tipos), anal: _tm('A2', PLANTILLAS.anal), busq: _tm('A3', PLANTILLAS.busq), plazo: _tm('A4', PLANTILLAS.plazo), fin1: _tm('B1', PLANTILLAS.fin1),
  fin2: {pre: 'B3', post: 'B3', pct: 'B3', dilu: 'B3', vpn: 'B2', payback: 'B2'}};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const GEN = {
  /* ── 1 · formas de protección ── */
  tipos: (() => {
    const O = LABS.tipos.op, ACT = ACTIVOS, nombres = ['patente', 'marca', 'diseno', 'autor', 'secreto'];
    return {
      pre: r => { const k = elige(r, ACT), key = PROTECCION[k], buena = O[key];
        return {tipo: 'om', ...om(r, buena, nombres.filter(n => n !== key).map(n => O[n])), a: [O['act_' + k]], solA: [O['act_' + k], buena], clave: [buena], numeros: [], data: {k}}; },
      vigpat: r => { const y = entre(r, 2018, 2030), v = vencePatente(y);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [String(y)], solA: [String(y), String(v)], numeros: [v], data: {y, anio: true}}; },
      vigdis: r => { const y = entre(r, 2018, 2030), v = venceDiseno(y);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [String(y)], solA: [String(y), String(v)], numeros: [v], data: {y, anio: true}}; },
      renov: r => { const N = elige(r, [12, 15, 22, 25, 28, 35, 38, 45, 55, 62]), k = renovMarca(N);
        return {tipo: 'num', ok: k, tolAbs: 0, unidad: '', a: [N], solA: [N, Math.ceil(N / 10), k], numeros: [k], data: {N}}; },
      publica: r => { const mes = entre(r, 1, 12), y = entre(r, 2022, 2028), f = sumaMeses(y, mes, 18);
        return {tipo: 'num', ok: f.anio, tolAbs: 0, unidad: '', a: [mes, String(y)], solA: [mes, String(y), f.mes, String(f.anio)], numeros: [f.anio], data: {mes, y, anio: true}}; },
      criterios: r => { const nov = r() < 0.7, inv = r() < 0.7, ind = r() < 0.85, div = r() < 0.4, ok = patentable(nov, inv, ind, div);
        return {tipo: 'vf', ok, a: [nov ? O.nov_s : O.nov_n, inv ? O.inv_s : O.inv_n, ind ? O.ind_s : O.ind_n, div ? O.div_s : O.div_n], solA: [ok ? O.pat_s : O.pat_n], clave: [], data: {nov, inv, ind, div}}; }
    };
  })(),

  /* ── 2 · reivindicaciones ── */
  anal: (() => {
    const O = LABS.anal.op, lt = a => a.map(i => ELEMENTOS[i]).join(', ');
    const sub = (r, n) => mezcla([0, 1, 2, 3, 4, 5], r).slice(0, n).sort((x, y) => x - y);
    return {
      pre: r => { const n = elige(r, [3, 4]), c = sub(r, n), q = elige(r, c);
        return {tipo: 'om', ...om(r, O.amplia, [O.estrecha, O.igual, O.nula]), a: [lt(c), ELEMENTOS[q]], solA: [lt(c), ELEMENTOS[q]], clave: [O.amplia], numeros: [], data: {c, q}}; },
      infr: r => { let c, p, g = 0; const quiere = r() < 0.5;
        do { c = sub(r, elige(r, [2, 3])); p = sub(r, elige(r, [3, 4, 5])); g++; } while (infringe(c, p) !== quiere && g < 60);
        const ok = infringe(c, p), falta = c.filter(x => !p.includes(x));
        return {tipo: 'vf', ok, a: [lt(c), lt(p)], solA: [lt(c), lt(p), falta.length ? lt(falta) : '—', ok ? O.inf_s : O.inf_n], clave: [], data: {c, p}}; },
      novel: r => { let c, d, g = 0; const quiere = r() < 0.5;
        do { c = sub(r, elige(r, [2, 3])); d = sub(r, elige(r, [2, 3, 4, 5])); g++; } while (esNovedosa(c, [d]) !== quiere && g < 60);
        const ok = esNovedosa(c, [d]), falta = c.filter(x => !d.includes(x));
        return {tipo: 'vf', ok, a: [lt(c), lt(d)], solA: [lt(c), lt(d), falta.length ? lt(falta) : '—', ok ? O.nv_s : O.nv_n], clave: [], data: {c, d}}; },
      indep: r => { const n = entre(r, 5, 8), refs = [0]; for (let i = 2; i <= n; i++) refs.push(r() < 0.7 ? entre(r, 1, i - 1) : 0);
        if (refs.every(x => x === 0)) refs[1] = 1;
        const deps = refs.map((x, i) => x ? `${i + 1}→${x}` : null).filter(Boolean).join('; '), ind = refs.map((x, i) => x === 0 ? i + 1 : null).filter(Boolean), k = nIndependientes(refs);
        return {tipo: 'num', ok: k, tolAbs: 0, unidad: '', a: [n, deps], solA: [n, deps, ind.join(', '), k], numeros: [k], data: {refs}}; },
      cuenta: r => { const c = sub(r, elige(r, [1, 2, 3])), P = [0, 1, 2, 3].map(() => sub(r, elige(r, [2, 3, 4, 5]))), inf = P.map((p, i) => infringe(c, p) ? 'P' + (i + 1) : null).filter(Boolean), k = nInfringen(c, P);
        return {tipo: 'num', ok: k, tolAbs: 0, unidad: '', a: [lt(c), ...P.map(lt)], solA: [lt(c), ...P.map(lt), inf.length ? inf.join(', ') : '—', k], numeros: [k], data: {c, P}}; }
    };
  })(),

  /* ── 3 · búsqueda de patentes ── */
  busq: (() => {
    const O = LABS.busq.op;
    return {
      pre: r => { const k = elige(r, [2, 3, 4]), h = elige(r, [12, 18, 25, 40]);
        return {tipo: 'om', ...om(r, O.baja, [O.sube, O.igual, O.doble]), a: [k, h], solA: [k, h], clave: [O.baja], numeros: [h], data: {k, h}}; },
      prec: r => { const n = elige(r, [20, 25, 40, 50, 80]), tp = Math.round(n * elige(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8])), v = precisionPct(tp, n);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [n, tp], solA: [n, tp, nfr(v, 1)], numeros: [v], data: {n, tp}}; },
      rec: r => { const R0 = elige(r, [10, 12, 15, 20, 25, 40]), tp = entre(r, 2, R0 - 1), v = recallPct(tp, R0);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [R0, tp], solA: [R0, tp, nfr(v, 1)], numeros: [v], data: {R: R0, tp}}; },
      f1b: r => { const P = elige(r, [30, 40, 50, 60, 75, 80, 90]), Rr = elige(r, [20, 25, 40, 50, 60, 80]), v = f1Pct(P, Rr);
        return {tipo: 'num', ok: v, tolAbs: 0.3, unidad: '%', a: [P, Rr], solA: [P, Rr, nfr(v, 1)], numeros: [v], data: {P, R: Rr}}; },
      or: r => { const a = entre(r, 15, 60), b = entre(r, 15, 60), c = entre(r, 3, Math.min(a, b) - 2), v = uneO(a, b, c);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [a, b, c], solA: [a, b, c, v], numeros: [v], data: {a, b, c}}; },
      visib: r => { const mes = entre(r, 1, 12), y = entre(r, 2024, 2028), d = ultimoMesVisible(y, mes);
        return {tipo: 'num', ok: d.anio, tolAbs: 0, unidad: '', a: [mes, String(y)], solA: [mes, String(y), d.mes, String(d.anio)], numeros: [d.anio], data: {mes, y, anio: true}}; }
    };
  })(),

  /* ── 4 · plazos de la solicitud ── */
  plazo: (() => {
    const O = LABS.plazo.op;
    return {
      pre: r => { const m = entre(r, 1, 11);
        return {tipo: 'om', ...om(r, O.m12, [O.m6, O.m18, O.m30]), a: [m], solA: [m, 12 - m], clave: [O.m12], numeros: [12], data: {m}}; },
      pub: r => { const mes = entre(r, 1, 12), y = entre(r, 2022, 2028), f = sumaMeses(y, mes, PLAZOS.publicacion);
        return {tipo: 'num', ok: f.mes, tolAbs: 0, unidad: '', a: [mes, String(y)], solA: [mes, String(y), f.mes, String(f.anio)], numeros: [f.mes], data: {mes, y}}; },
      nac: r => { const mes = entre(r, 1, 12), y = entre(r, 2022, 2028), f = sumaMeses(y, mes, PLAZOS.fasenacional);
        return {tipo: 'num', ok: f.anio, tolAbs: 0, unidad: '', a: [mes, String(y)], solA: [mes, String(y), f.mes, String(f.anio)], numeros: [f.anio], data: {mes, y, anio: true}}; },
      resumen: r => { const w = entre(r, 155, 260, 5), v = palabrasSobran(w);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [w], solA: [w, v], numeros: [v], data: {w}}; },
      quedan: r => { const x = entre(r, 1, 11);
        return {tipo: 'num', ok: 12 - x, tolAbs: 0, unidad: '', a: [x], solA: [x, 12 - x], numeros: [12 - x], data: {x}}; }
    };
  })(),

  /* ── 5 · finanzas I ── */
  fin1: (() => {
    const O = LABS.fin1.op;
    return {
      pre: r => { const F0 = elige(r, [20000, 30000, 50000, 80000]), P = elige(r, [20, 25, 30, 40]), cv = elige(r, [8, 10, 12]), e0 = equilibrioUd(F0, P, cv), e1 = equilibrioUd(2 * F0, P, cv);
        return {tipo: 'om', ...om(r, O.dobla, [O.mas, O.menos, O.igual]), a: [F0, 2 * F0], solA: [F0, 2 * F0, e0, e1], clave: [O.dobla], numeros: [e0, e1], data: {F0, P, cv}}; },
      mb: r => { const P = elige(r, [20, 30, 40, 60, 80]), c = Math.round(P * elige(r, [0.2, 0.3, 0.4, 0.5, 0.6])), v = margenBrutoPct(P, c);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [P, c], solA: [P, c, nfr(v, 1)], numeros: [v], data: {P, c}}; },
      pe: r => { const F = elige(r, [20000, 40000, 50000, 80000, 120000]), P = elige(r, [20, 25, 30, 40, 50]), cv = elige(r, [6, 8, 10, 12]), v = equilibrioUd(F, P, cv);
        return {tipo: 'num', ok: v, tolAbs: 1, unidad: '', a: [F, P, cv], solA: [F, P, cv, P - cv, v], numeros: [v], data: {F, P, cv}}; },
      bene: r => { const P = elige(r, [20, 25, 30, 40, 50]), cv = elige(r, [6, 8, 10, 12]), F = elige(r, [20000, 40000, 50000, 80000]), q = elige(r, [1000, 2000, 3000, 5000, 8000]), v = beneficio(q, P, cv, F);
        return {tipo: 'num', ok: v, tolAbs: Math.max(1, Math.abs(v) * 0.01), unidad: '€', a: [P, cv, F, q], solA: [P, cv, F, q, v], numeros: [v], data: {P, cv, F, q}}; },
      runway: r => { const caja = elige(r, [60000, 120000, 200000, 300000, 500000]), g = elige(r, [20000, 25000, 30000, 40000]), ing = elige(r, [2000, 5000, 8000, 10000]), q = quemaMensual(g, ing), v = runway(caja, q);
        return {tipo: 'num', ok: v, tolAbs: 0.15, unidad: 'meses', a: [caja, g, ing], solA: [caja, g, ing, q, nfr(v, 1)], numeros: [v], data: {caja, g, ing}}; },
      ltv: r => { const arpu = elige(r, [15, 20, 30, 40, 50]), mg = elige(r, [50, 60, 70, 80]), ch = elige(r, [2, 3, 4, 5, 8]), cac = elige(r, [30, 40, 60, 80, 100, 150]), L0 = ltvEur(arpu, mg, ch), v = ratioLtvCac(L0, cac);
        return {tipo: 'num', ok: v, tolRel: 0.03, unidad: '', a: [arpu, mg, ch, cac], solA: [arpu, mg, ch, cac, nfr(L0, 0), nfr(v, 1)], numeros: [v, L0], data: {arpu, mg, ch, cac}}; }
    };
  })(),

  /* ── 6 · finanzas II y start-ups ── */
  fin2: (() => {
    const O = LABS.fin2.op;
    return {
      pre: r => { const inv = elige(r, [0.5, 1, 1.5, 2]), p1 = elige(r, [3, 4, 5, 6]), p2 = p1 + elige(r, [1, 2, 3]), a = pctInversor(p1, inv), b = pctInversor(p2, inv);
        return {tipo: 'om', ...om(r, O.baja, [O.sube, O.igual]), a: [inv, p1, p2], solA: [inv, p1, p2, nfr(a, 1), nfr(b, 1)], clave: [O.baja], numeros: [a, b], data: {inv, p1, p2}}; },
      post: r => { const pre = elige(r, [2, 3, 4, 5, 8, 10]), inv = elige(r, [0.5, 1, 1.5, 2, 3]), v = postMoney(pre, inv);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: 'M€', a: [pre, inv], solA: [pre, inv, nfr(v, 1)], numeros: [v], data: {pre, inv}}; },
      pct: r => { const pre = elige(r, [2, 3, 4, 5, 8, 10]), inv = elige(r, [0.5, 1, 1.5, 2, 3]), po = postMoney(pre, inv), v = pctInversor(pre, inv);
        return {tipo: 'num', ok: v, tolAbs: 0.15, unidad: '%', a: [pre, inv], solA: [pre, inv, nfr(po, 1), nfr(v, 1)], numeros: [v, po], data: {pre, inv}}; },
      dilu: r => { const f0 = elige(r, [60, 70, 80, 90, 100]), nw = elige(r, [10, 15, 20, 25, 30]), v = dilucion(f0, nw);
        return {tipo: 'num', ok: v, tolAbs: 0.15, unidad: '%', a: [f0, nw], solA: [f0, nw, nfr(v, 1)], numeros: [v], data: {f0, nw}}; },
      vpn: r => { const I = elige(r, [50, 80, 100, 150, 200]), F = Math.round(I / elige(r, [2.5, 3, 4]) / 5) * 5, n = elige(r, [3, 4, 5, 6]), tasa = elige(r, [5, 8, 10, 12]), v = vpn(flujosAnual(I, F, n), tasa);
        return {tipo: 'num', ok: v, tolAbs: Math.max(1, Math.abs(v) * 0.02), unidad: 'k€', a: [I, F, n, tasa], solA: [I, F, n, tasa, nfr(v + I, 1), nfr(v, 1)], numeros: [v, v + I], data: {I, F, n, tasa}}; },
      payback: r => { const I = elige(r, [60, 100, 120, 150, 200]), F = elige(r, [20, 25, 30, 40, 50]), v = I / F;
        return {tipo: 'num', ok: v, tolAbs: 0.06, unidad: 'años', a: [I, F], solA: [I, F, nfr(v, 1)], numeros: [v], data: {I, F}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8713-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8713-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8713)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (tipos, anal, busq, plazo, fin1, fin2)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, A4, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};

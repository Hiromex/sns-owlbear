const S = v => String(v ?? "").trim().toUpperCase(), T = v => String(v ?? "").trim();
const N = v => { if (typeof v === "number") return v; const t = String(v ?? "").trim().replace(",", "."); return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null };
export function parse(g) {
  const o = {}, rowOf = l => g.findIndex(r => r.some(c => S(c) === l));
  const near = (l, dr = 3) => { for (let i = 0; i < g.length; i++) for (let j = 0; j < g[i].length; j++) if (S(g[i][j]).startsWith(l))
    for (let k = 1; k <= dr; k++) { const v = g[i + k]?.[j]; if (v !== "" && v != null) return v } return null };
  const right = l => { for (const r of g) { const j = r.findIndex(c => S(c) === l); if (j >= 0) { const v = r.slice(j + 1).find(c => c !== "" && c != null); if (v != null) return v } } return null };
  const st = rowOf("STATUS");
  o.atributos = {};
  if (st >= 0) {
    const vr = g.findIndex((r, i) => i > st && S(r[1]) === "VALOR"), pr = g.findIndex((r, i) => i > st && S(r[1]) === "PRECISÃO");
    g[st].forEach((c, j) => { const n = T(c), v = N(g[vr]?.[j]); if (n && S(c) !== "STATUS" && v !== null) o.atributos[n] = { valor: v, precisao: N(g[pr]?.[j]) } });
  }
  const en = rowOf("ENERGIAS"), to = rowOf("TOTAL"), pe = rowOf("PERDIDO"), at = rowOf("ATUAL");
  o.energias = {}; o.derivados = {}; o.defesa = {};
  if (en >= 0 && to >= 0) {
    g[en].forEach((c, j) => {
      const n = T(c).replace(/\s*\(.*\)\s*$/, ""); if (!n || S(c) === "ENERGIAS") return;
      const t = N(g[to][j]); if (t === null) return;
      const p = pe >= 0 ? N(g[pe][j]) : null, a = at >= 0 ? N(g[at][j]) : null;
      if (p !== null) o.energias[n] = { total: t, perdido: p, atual: a ?? t - p }; else o.derivados[n] = t;
    });
    if (pe >= 0 && at >= 0) g[pe].forEach((c, j) => { const n = T(c);
      if (j > 1 && j <= 16 && typeof c === "string" && n && N(c) === null && !/^(TRUE|FALSE)$/i.test(n)) o.defesa[n] = N(g[at][j]) ?? 0 });
  }
  const tcol = hd => { const i = hd >= 0 ? g[hd].findIndex(c => S(c) === "TOTAL") : -1; return i >= 0 ? i : 3 };
  const cb = tcol(g.findIndex(r => S(r[1]) === "HABILIDADE"));
  o.combate = {};
  ["CC", "CD", "ESQ", "LM"].forEach(k => { const i = g.findIndex(r => S(r[1]) === k); if (i >= 0) { const v = N(g[i][cb]); if (v !== null) o.combate[k] = v } });
  o.det = {};
  { const hb = g.findIndex(r => S(r[1]) === "HABILIDADE"), bi = hb >= 0 ? g[hb].findIndex(c => S(c) === "BASE") : -1, ai = hb >= 0 ? g[hb].findIndex(c => S(c) === "ATRIBUTO") : -1;
    if (bi >= 0 && ai >= 0) ["CC", "CD"].forEach(k => { const i = g.findIndex(r => S(r[1]) === k); if (i >= 0) o.det[k] = { base: N(g[i][bi]) ?? 0, atrib: N(g[i][ai]) ?? 0 } }) }
  const ps = rowOf("PERÍCIA"), d0 = rowOf("DANOS"), d1 = g.findIndex(r => r.some(c => S(c).startsWith("MODIFICADORES DE DANO")));
  o.pericias = {}; o.sem_treino = [];
  if (ps >= 0) { const pc = tcol(ps); for (let i = ps + 1; i < (d0 > ps ? d0 : g.length); i++) {
    const n = T(g[i][1]).replace(/^\*+/, ""); if (!n) continue; const v = N(g[i][pc]); if (v !== null) o.pericias[n] = v; else o.sem_treino.push(n) } }
  o.ataques = [];
  if (d0 >= 0 && d1 > d0) for (let i = d0 + 1; i < d1; i++) { const r = g[i]; if (!T(r[1]) || S(r[1]) === "TIPO") continue;
    const nome = r.slice(2).find(c => typeof c === "string" && T(c) && T(c) !== "-" && N(c) === null);
    const nums = r.slice(2).map(N).filter(x => x !== null);
    if (nome && nums.length >= 4) o.ataques.push({ nome: T(nome), graus: nums.slice(-4), total: nums.length >= 5 ? nums[nums.length - 5] : null, arma: /^(DANO DE ARMA|CUSTOMIZADO)/.test(S(r[1])) }) }
  o.mods = {};
  if (d1 >= 0) g[d1 + 1]?.forEach((c, j) => { if (T(c)) o.mods[T(c)] = g[d1 + 2]?.[j] ?? "" });
  o.ativaveis = {};
  g.slice(0, 40).forEach(r => r.forEach((c, j) => { if (j >= 14 && typeof c === "string" && T(c) && typeof r[j + 1] === "boolean") o.ativaveis[T(c)] = r[j + 1] }));
  o.id = { nome: near("NOME DA PERSON"), cla: near("CLÃ"), nc: near("NÍVEL DE CAMPA"), patente: near("PATENTE"),
    alcance_cc: right("ALCANCE CC"), yin: near("YIN"), yang: near("YANG") };
  if (at >= 0 && en >= 0) { const r = g[at + 2] || [], cj = l => g[en].findIndex(c => S(c).startsWith(l));
    o.id.sensor = r[cj("INICIATIVA")] || null; o.id.tamanho = r[cj("DESLOCAMENTO")] || null }
  return o;
}


const near2 = (g, l, dr = 3) => { for (let i = 0; i < g.length; i++) for (let j = 0; j < g[i].length; j++) if (S(g[i][j]).startsWith(l)) for (let k = 1; k <= dr; k++) { const v = g[i + k]?.[j]; if (v !== "" && v != null) return v } return null };
const dir = (g, l) => { for (const r of g) { const j = r.findIndex(c => S(c) === l); if (j >= 0) { const v = r.slice(j + 1).find(c => c !== "" && c != null); if (v != null) return v } } return null };
const colOf = (row, l) => (row || []).findIndex(c => S(c) === l);
export function parsePoderes(g) {
  const o = { poderes: [], aptidoes: [], parametros: null, pontos: { totais: near2(g, "TOTAIS", 2), restantes: near2(g, "RESTANTES", 2), limite: near2(g, "LIMITE DE PODER", 2) } };
  const pi = g.findIndex(r => S(r[1]) === "PODERES"), hi = pi < 0 ? -1 : g.findIndex((r, i) => i > pi && S(r[1]) === "NOME"), pa = g.findIndex(r => S(r[1]) === "PARÂMETROS");
  if (hi >= 0) { const h = g[hi], ni = colOf(h, "NÍVEL"), ei = colOf(h, "EFEITOS"), ci = colOf(h, "CUSTO");
    for (let i = hi + 1; i < (pa > hi ? pa : hi + 8); i++) { const r = g[i] || [], n = T(r[1]); if (!n) continue; const nv = N(r[ni]) ?? 0;
      if (/^PODER \d+$/i.test(n) && !nv) continue; o.poderes.push({ nome: n, nivel: nv, efeitos: T(r[ei]), custo: N(r[ci]) ?? 0 }) } }
  if (pa >= 0) { const lab = g[pa], val = g[pa + 1] || []; o.parametros = { tipo: T(val[1]) }; for (const k of ["DANO", "DUREZA", "DIF", "TAMANHO", "ALCANCE"]) { const j = colOf(lab, k); if (j >= 0) o.parametros[k] = val[j] ?? "" } }
  const ai = g.findIndex(r => S(r[1]) === "APTIDÕES"), ah = ai < 0 ? -1 : g.findIndex((r, i) => i > ai && S(r[1]) === "NOME");
  if (ah >= 0) { const h = g[ah], di = colOf(h, "DESCRIÇÃO"), ci = colOf(h, "CUSTO");
    for (let i = ah + 1; i < g.length; i++) { const r = g[i] || [], n = T(r[1]), d = T(r[di]); if (!n) continue;
      if (/^APTIDÃO( GRATUITA)?$/i.test(n) && (!d || S(d) === "DESCRIÇÃO")) continue; o.aptidoes.push({ nome: n, desc: d, custo: N(r[ci]) ?? 0 }) } }
  return o;
}
export function parseInv(g) {
  const o = { ryos: near2(g, "RYOS:", 2), guardados: dir(g, "RYOS GUARDADOS:"), comp: { total: near2(g, "TOTAL DE COMP", 2), livre: near2(g, "COMP. SEM PENALIDADE", 2), pen: near2(g, "PENALIDADE ATUAL", 2) }, armadura: null, armas: [], itens: [] };
  const tab = l => g.findIndex(r => S(r[1]) === l), ar = tab("ARMADURA"), aa = tab("ARMAMENTO"), it = tab("ITEM"), gu = tab("ITENS GUARDADOS");
  if (ar >= 0) { const h = g[ar], v = g[ar + 1] || []; o.armadura = { nome: T(v[1]), abs: v[colOf(h, "ABSORÇÃO")], dur: v[colOf(h, "DUREZA")], pen: v[colOf(h, "PENALIDADE")], tipo: v[colOf(h, "TIPO")] } }
  if (aa >= 0) { const h = g[aa], c = l => colOf(h, l); for (let i = aa + 1; i < (it > aa ? it : aa + 7); i++) { const r = g[i] || [], n = T(r[1]); if (n) o.armas.push({ nome: n, dano: r[c("DANO")], alc: r[c("ALCANCE")], crit: r[c("CRÍTICO")], tipo: r[c("TIPO")], desc: T(r[c("DESCRIÇÃO")]) }) } }
  if (it >= 0) { const h = g[it], c = l => colOf(h, l); for (let i = it + 1; i < (gu > it ? gu : g.length); i++) { const r = g[i] || [], n = T(r[1]); if (n) o.itens.push({ nome: n, qtd: r[c("QUANT.")], desc: T(r[c("DESCRIÇÃO")]) }) } }
  return o;
}

export const CANAL = "com.shinobi-no-sho/rolagens";
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let _cfg = null;
export const ls = { get(k, d = null) { try { return JSON.parse(localStorage.getItem("sns/" + k)) ?? d } catch { return d } }, set(k, v) { if (k === "cfg") _cfg = null; try { localStorage.setItem("sns/" + k, JSON.stringify(v)) } catch { } } };
export const cfgGet = () => _cfg ??= (ls.get("cfg", {}) || {});
if (typeof addEventListener === "function") addEventListener("storage", e => { if (e.key === "sns/cfg") _cfg = null });
export const rnd = n => { const lim = Math.floor(0x100000000 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return 1 + (a[0] % n) };
export const cor = x => /^#[0-9a-f]{6}$/i.test(x) ? x : null;
export const sg = v => (v >= 0 ? "+" : "") + v;
const hm = t => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
export const resumo = (e, hora) => (hora && e.t ? hm(e.t) + " · " : "") + (e.tipo === "energia" ? `${e.nome} · ${e.energia} ${sg(e.delta)} → ${e.para}/${e.max}${e.motivo ? " · " + e.motivo : ""}` : e.tipo === "oculto" ? `${e.nome} · ???` : e.tipo === "puro" ? `${e.nome} · ${puroTxt(e)}` : `${e.nome} · ${e.rot}: [${e.a}+${e.b}] ${sg(e.bonus)}${e.mod ? " " + sg(e.mod) : ""} = ${e.total}${e.g != null ? " · Grau " + (e.g || "—") : ""}${e.ok === true ? " · acerta" : e.ok === false ? " · erra" : ""}${e.dano != null ? " · Dano " + e.dano + (e.ok == null ? " (se acertar)" : "") : ""}${e.auto === "crit" ? " · CRÍTICO" : e.auto === "falha" ? " · FALHA" : ""}`);
export const cls = e => e.auto === "crit" ? "c" : e.auto === "falha" ? "f" : "";
export const trayHtml = `<div class="tray"><div class="d8">·</div><div class="d8">·</div></div>`;
export function dados(el, a, b, anim) {
  const ds = el?.querySelectorAll(".d8"); if (!ds?.length) return; const fin = [a, b];
  if (!anim || matchMedia("(prefers-reduced-motion: reduce)").matches) { ds.forEach((d, i) => d.textContent = fin[i]); return }
  ds.forEach(d => d.classList.add("rolando")); let t = 0;
  const iv = setInterval(() => { ds.forEach(d => d.textContent = 1 + Math.floor(Math.random() * 8));
    if ((t += 70) >= 700) { clearInterval(iv); ds.forEach((d, i) => { d.textContent = fin[i]; d.classList.remove("rolando") }) } }, 70);
}

export const VIS = { todos: "Todos", jm: "Jogador e mestre", eu: "Só o jogador", m: "Só o mestre", sg: "Todos menos o mestre" };
export const pode = (e, id, gm) => { const v = e.vis || "todos", eu = e.autor === id; return v === "todos" || (v === "jm" && (eu || gm)) || (v === "eu" && eu) || (v === "m" && gm) || (v === "sg" && !gm) };
export const aplicaTema = () => { const g = cfgGet(); document.documentElement.dataset.tema = g.tema || "escuro"; document.documentElement.dataset.cores = g.cores === false ? "off" : "on" };
export const rollHtml = (e, hora) => {
  const comCor = cfgGet().cores !== false, k = (cl, t) => comCor ? `<span class="${cl}">${esc(t)}</span>` : esc(t), h = hora && e.t ? `<small>${hm(e.t)}</small> ` : "";
  const tag = (e.efs?.length ? " · " + k("kv", "ativáveis: " + e.efs.join(", ")) : "") + (e.vis && e.vis !== "todos" && e.tipo !== "energia" ? " · " + k("kv", VIS[e.vis]) : "") + (e.revelado ? " · " + k("kv", "revelada") : "");
  if (e.tipo === "energia") return `${h}<b>${esc(e.nome)}</b> · ${esc(e.energia)} ${k(e.delta < 0 ? "ker" : "kok", sg(e.delta))} → ${e.para}/${e.max}${e.motivo ? " · " + esc(e.motivo) : ""}`;
  if (e.tipo === "oculto") return `${h}<b>${esc(e.nome)}</b> · ${k("kv", "???")}`;
  if (e.tipo === "puro") return `${h}<b>${esc(e.nome)}</b> · ${esc(e.rot)}<br><b>${esc(puroTxt(e))}</b>${tag}`;
  return h + `<b>${esc(e.nome)}</b> · ${esc(e.rot)}<br>[${e.a}+${e.b}] ${sg(e.bonus)}${e.mod ? " " + sg(e.mod) : ""} = <b>${e.total}</b>`
    + (e.g != null ? " · " + k("kg", "Grau " + (e.g || "—") + (e.meio && e.g ? ",5" : "")) : "") + (e.ok === true ? " · " + k("kok", "acerta") : e.ok === false ? " · " + k("ker", "erra") : "")
    + (e.dano != null ? " · " + k("kd", "Dano " + e.dano + (e.ok == null ? " (se acertar)" : "")) : "")
    + (e.auto === "crit" ? " · " + k("kok", "CRÍTICO") : e.auto === "falha" ? " · " + k("ker", "FALHA") : "") + tag;
};
export const puroTxt = e => `${e.rot}: ${e.vals.join(", ")}${e.cst ? " " + sg(e.cst) : ""}${e.vals.length > 1 || e.cst ? " = " + e.total : ""}`;

// Owlbear simulado: guarda itens da cena em memória e registra o que a extensão faz.
const clone0 = x => JSON.parse(JSON.stringify(x));
const S = globalThis.__S = { items: globalThis.__ITEMS ? clone0(globalThis.__ITEMS) : [], md: globalThis.__MD ? clone0(globalThis.__MD) : {}, items_h: [], bc_h: [], role: globalThis.__ROLE || "GM", id: "P1", notes: [], popovers: [], menus: [], sent: [] };
const clone = x => JSON.parse(JSON.stringify(x)), casa = (f, i) => typeof f === "function" ? f(i) : true;
S.fire = () => S.items_h.forEach(h => h(clone(S.items)));
const OBR = {
  isAvailable: true, onReady: cb => cb(),
  player: { get id() { return S.id }, getRole: async () => S.role, getName: async () => "Teste", onChange: () => { }, getSelection: async () => S.sel || [] },
  broadcast: { onMessage: (c, h) => S.bc_h.push(h), sendMessage: async (c, d, o) => { S.sent.push({ d, o }) } },
  notification: { show: m => S.notes.push(m) },
  viewport: { getWidth: async () => 1200, getHeight: async () => 800 },
  popover: { open: async o => { S.popovers.push(o.id); (S.popovers_full ||= []).push(JSON.parse(JSON.stringify(o))) }, close: async () => { }, setHeight: async () => { } },
  contextMenu: { create: o => S.menus.push(o.id) },
  scene: { isReady: async () => true, onReadyChange: () => { }, grid: { getDpi: async () => 150 }, getMetadata: async () => clone(S.md), setMetadata: async m => { await new Promise(r => setTimeout(r, 5)); Object.assign(S.md, clone(m)) }, onMetadataChange: () => { },
    items: { onChange: h => S.items_h.push(h), getItems: async f => clone(S.items.filter(i => casa(f, i))),
      addItems: async its => { S.items.push(...clone(its)); S.fire() }, deleteItems: async ids => { S.items = S.items.filter(i => !ids.includes(i.id)); S.fire() },
      updateItems: async (f, fn) => { const c = clone(S.items.filter(i => casa(f, i))); fn(c); for (const x of c) Object.assign(S.items.find(i => i.id === x.id), x); S.fire() } } }
};
let n = 0; const ESTILO = { fillColor: 1, fillOpacity: 1, strokeWidth: 1, strokeOpacity: 1 };
export const buildShape = () => { const o = { id: "bar" + ++n, type: "SHAPE", style: {}, metadata: {}, visible: true }; const p = new Proxy({}, { get: (_, k) => k === "build" ? () => o : v => { if (ESTILO[k]) o.style[k] = v; else o[k] = v; return p } }); return p };
export default OBR;

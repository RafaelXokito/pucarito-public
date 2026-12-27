export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const parado = matchMedia('(prefers-reduced-motion: reduce)');

const euro = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', useGrouping: false });
export const dinheiro = (v) => euro.format(v);
export const milimetros = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
export const preencher = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
export const ler = (o, caminho) => caminho.split('.').reduce((x, k) => x?.[k], o);
export function h(tag, props = {}, ...filhos) {
  const [nome, ...classes] = tag.split('.');
  const e = document.createElement(nome);
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.flat().filter((f) => f != null));
  return e;
}
export const A_VENDA = ['vasos', 'casa_banho'];
export const grupoDe = (D, slug) => A_VENDA.find((g) => Object.hasOwn(D[g].modelos, slug));

export const CORES = { marfim: '#EBEBE3', rosa: '#EAB8CA', lilas: '#9389C2' };
const FORMA = { retrato: [1280, 1600], corte: [1280, 1600], aberto: [1280, 1600], detalhe: [1600, 1600], quadrado: [1400, 1400], largo: [1920, 1080], brinco: [1200, 1200] };
export function foto(base, vista, alt, sizes, lazy = true) {
  const [w, alto] = FORMA[vista];
  const src = `img/${base}.webp`;
  return h('img', {
    sizes, srcset: `img/${base}-800.webp ${Math.round((800 * w) / alto)}w, ${src} ${w}w`, src, width: w, height: alto, alt,
    decoding: 'async', loading: lazy ? 'lazy' : null,
  });
}
export const base = (slug, vista, cor) => [slug, vista, cor].filter(Boolean).join('-');
export const ancora = (slug) => slug.replace('-organica', '');

export const avisar = (texto) => { const a = $('#aviso'); a.textContent = ''; requestAnimationFrame(() => { a.textContent = texto; }); };

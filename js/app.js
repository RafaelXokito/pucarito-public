import { $, $$, preencher, foto, base, parado, avisar, CORES, grupoDe } from './util.js';
import { montar } from './elenco.js';
import { familia } from './familia.js';
import { mover } from './movimento.js';

const raiz = document.documentElement;
const D = await fetch('data/dados.json', { cache: 'no-cache' }).then((r) => r.json()).catch((e) => { raiz.classList.remove('js'); throw e; });

$$('[data-elenco]').forEach(montar);
$$('[data-familia]').forEach((e) => familia(e, D.familias.modelos[e.dataset.familia]));

let cor = 'varias';
const quadros = $$('[data-vaso]');
const dados = (slug) => { const g = D[grupoDe(D, slug)]; return { g, p: g.modelos[slug] }; };
const VISTA = { vasos: 'corte', casa_banho: 'aberto' };

async function pintar(quadro, slug, novaCor, atraso) {
  if (quadro.dataset.cor === novaCor) return;
  quadro.dataset.cor = novaCor;
  const antiga = quadro.querySelector('img:not(.por-dentro)'), aberta = quadro.classList.contains('aberta');
  const { g, p: { nome } } = dados(slug);
  const novas = [foto(base(slug, 'retrato', novaCor), 'retrato', preencher(g.alt, { nome, cor: D.cores[novaCor].toLowerCase() }), antiga.sizes, false)];
  if (aberta) novas.push(fotoDentro(quadro));
  const longe = quadro.getBoundingClientRect(), perto = longe.bottom > -innerHeight && longe.top < innerHeight * 2;
  if (!perto) novas.forEach((n) => { n.loading = 'lazy'; });
  else await Promise.all(novas.map((n) => n.decode().catch(() => {})));
  if (quadro.dataset.cor !== novaCor) return;
  const velhas = $$('img', quadro);
  quadro.append(...novas);
  if (parado.matches || !perto) return velhas.forEach((v) => v.remove());
  Promise.all(novas.map((n) => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: atraso, easing: 'ease', fill: 'backwards' }).finished))
    .then(() => velhas.forEach((v) => v.remove())).catch(() => {});
}

function fotoDentro(quadro) {
  const slug = quadro.dataset.vaso, { g, p } = dados(slug), vista = VISTA[grupoDe(D, slug)];
  const i = foto(base(slug, vista, quadro.dataset.cor), vista, preencher(g.alt_aberto, { nome: p.nome, cor: D.cores[quadro.dataset.cor].toLowerCase() }), quadro.querySelector('img').sizes, false);
  i.className = 'por-dentro';
  return i;
}
async function abrir(quadro, sim, devagar) {
  quadro.dataset.quer = sim;
  quadro.style.setProperty('--tempo', devagar ? '1.6s' : '.9s');
  quadro.style.setProperty('--ritmo', devagar ? 'cubic-bezier(.45,0,.25,1)' : 'var(--curva)');
  if (sim && !quadro.querySelector('.por-dentro')) {
    const i = fotoDentro(quadro), antes = quadro.dataset.cor;
    quadro.append(i);
    try { await i.decode(); } catch { }
    if (quadro.dataset.cor !== antes) { i.remove(); if (quadro.dataset.quer === 'true') abrir(quadro, sim, devagar); return; }
    i.getBoundingClientRect();
  }
  quadro.classList.toggle('aberta', quadro.dataset.quer === 'true');
}
for (const b of $$('[data-dentro]')) {
  const q = $(`[data-vaso="${b.dataset.dentro}"]`), { g, p: { nome } } = dados(b.dataset.dentro);
  let fixo = false, espera = 0;
  b.addEventListener('click', () => {
    fixo = !fixo;
    abrir(q, fixo, false);
    b.textContent = fixo ? g.fechar : g.abrir;
    b.setAttribute('aria-label', `${b.textContent}: ${nome}`);
  });
  q.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !fixo && !parado.matches) espera = setTimeout(() => abrir(q, true, true), 180); });
  q.addEventListener('pointerleave', () => { clearTimeout(espera); if (!fixo) abrir(q, false, true); });
}

function escolherCor(nova) {
  cor = nova;
  raiz.dataset.sala = nova;
  $$('input[name="cor"]').forEach((r) => { r.checked = r.value === nova; });
  $$('input[name="cor-casa"]').forEach((r) => { r.checked = r.value === (nova === 'varias' ? dados(r.closest('fieldset').dataset.de).p.cor_inicial : nova); });
  $('#cor-nome').textContent = D.cores[nova];
  $$('[data-tira]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tira === nova));
  quadros.forEach((q, i) => pintar(q, q.dataset.vaso, nova === 'varias' ? dados(q.dataset.vaso).p.cor_inicial : nova, i * 40));
  avisar(preencher(D.cores.anuncio, { cor: D.cores[nova] }));
  cabecalho();
}
$('#cores').addEventListener('change', (e) => escolherCor(e.target.value));
$('#cores-casa')?.addEventListener('change', (e) => escolherCor(e.target.value));
$$('[data-tira]').forEach((b) => b.addEventListener('click', () => escolherCor(b.dataset.tira === cor ? 'varias' : b.dataset.tira)));

const topo = $('#topo');
const cenas = $$('.cena').map((e) => ({ e, inversa: 'inversa' in e.dataset, l: -1, p: 0 }));
const zonas = $$('[data-chao]');
const passo = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
let antes = scrollY, marcado = false, aSaltar = 0;

function cabecalho() {
  const y = 32;
  const z = zonas.find((e) => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  let chao = z ? z.dataset.chao : 'capa';
  raiz.classList.toggle('no-topo', scrollY < 8);
  let tom = z?.dataset.tom;
  if (chao === 'cena') {
    const c = cenas.find((x) => x.e === z), dia = parado.matches ? false : c.inversa ? c.p > 0.68 : c.p < 0.32;
    chao = dia ? 'areia' : 'noite';
    if (dia) tom = z.style.getPropertyValue('--dia');
  }
  topo.dataset.fundo = chao;
  if (tom) topo.style.setProperty('--chao', tom); else topo.style.removeProperty('--chao');
}
function cena(c, a) {
  const { e } = c, r = e.getBoundingClientRect();
  if (r.bottom < -a || r.top > 2 * a) return false;
  const p = c.p = passo(0, 1, -r.top / (r.height - a)), l = c.inversa ? 1 - passo(0.48, 0.88, p) : passo(0.12, 0.52, p);
  if (l !== c.l) { c.l = l; e.style.setProperty('--l', l.toFixed(4)); }
  e.classList.toggle('de-dia-ainda', p < 0.08);
  e.classList.toggle('noite-feita', c.inversa ? p < 0.47 : p >= 0.53);
  e.classList.toggle('dentro-feito', c.inversa ? p >= 0.2 && p < 0.47 : p >= 0.72);
  return c.inversa ? p >= 0.47 && p < 0.9 : p > 0.08 && p < 0.53;
}

function aoRolar() {
  marcado = false;
  const y = scrollY, a = innerHeight;
  if (!parado.matches) {
    let escurece = false;
    for (const c of cenas) escurece = cena(c, a) || escurece;
    if (Math.abs(y - antes) > 4 || y < 80) {
      raiz.classList.toggle('topo-fora', !aSaltar && y > 80 && y > antes);
      antes = y;
    }
    raiz.classList.toggle('a-escurecer', escurece);
  }
  cabecalho();
}
const pedir = () => { if (!marcado) { marcado = true; requestAnimationFrame(aoRolar); } };
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', pedir);
parado.addEventListener('change', () => { raiz.classList.remove('topo-fora', 'a-escurecer'); pedir(); });
const saltar = () => { clearTimeout(aSaltar); aSaltar = setTimeout(() => { aSaltar = 0; }, 1600); raiz.classList.remove('topo-fora'); };
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) saltar(); });
topo.addEventListener('focusin', () => raiz.classList.remove('topo-fora'));
new IntersectionObserver(([e]) => $('#cores').classList.toggle('presa', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#cores-marca'));

const menu = $('#menu'), ligacoes = $('#ligacoes');
const abrirMenu = (sim) => {
  menu.setAttribute('aria-expanded', sim);
  menu.textContent = sim ? D.navegacao.fechar_menu : D.navegacao.menu;
  ligacoes.classList.toggle('aberto', sim);
};
menu.addEventListener('click', () => abrirMenu(menu.getAttribute('aria-expanded') !== 'true'));
ligacoes.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
topo.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { abrirMenu(false); menu.focus(); } });

raiz.dataset.sala = cor;
aoRolar();
mover();
const lugar = /^#[\w-]+$/.test(location.hash) && $(location.hash);
if (lugar) { saltar(); lugar.scrollIntoView({ behavior: 'instant' }); }
const deslizar = () => setTimeout(() => raiz.classList.add('suave'), 400);
if (document.readyState === 'complete') deslizar(); else addEventListener('load', deslizar);

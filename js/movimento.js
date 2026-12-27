import { $, $$, parado } from './util.js';
function aoVer(e, f, parte = 0.2) {
  if (e.getBoundingClientRect().top < innerHeight) return false;
  const io = new IntersectionObserver(([x]) => {
    const passou = x.boundingClientRect.bottom < 0;
    if (!x.isIntersecting && !passou) return;
    if (!passou && x.intersectionRatio < parte && x.intersectionRect.height < innerHeight * 0.4) return;
    io.disconnect(); f(passou);
  }, { threshold: [0, parte / 2, parte, 0.5] });
  io.observe(e);
  return true;
}
function abrir(quando, partes, classe, passo = 110, limiar) {
  const esperam = aoVer(quando, () => partes.forEach((p) => p.classList.remove('espera')), limiar);
  partes.forEach((p, i) => {
    p.style.setProperty('--atraso', `${i * passo}ms`);
    if (esperam) p.classList.add('espera');
    p.getBoundingClientRect();
    p.classList.add(...classe.split(' '));
  });
}
function tracar(svg) {
  for (const p of $$('path', svg)) p.setAttribute('pathLength', '1');
  svg.classList.add('tracado');
}

export function mover() {
  if (parado.matches) return;
  abrir($('.dobras ul'), $$('.dobra-foto'), 'abre', 130, 0.1);
  $$('.vasos .quadro').forEach((q, i) => abrir(q.parentElement, [q], i % 2 ? 'abre da-direita' : 'abre', 0, 0.25));
  $$('.planta svg,.escala-lista svg').forEach(tracar);
  const escala = $$('.escala-lista svg');
  abrir($('.escala-lista'), escala, 'tracado', 160, 0.4);
  $$('.casa-texto .planta svg').forEach((s) => abrir(s, [s], 'tracado', 0, 0.6));
  for (const [k, lado] of [['onda', 'abre'], ['pano', 'abre de-cima'], ['amachucado', 'abre da-direita']]) {
    const f = $(`.f-${k} .familia-foto`);
    if (f) abrir(f.parentElement, [f], lado, 0, 0.25);
  }
  const foto = $('.casa-foto .quadro'), tampas = $('.casa-foto [data-dentro]');
  if (foto) {
    let mexeu = false;
    tampas.addEventListener('click', () => { mexeu = true; }, { once: true });
    aoVer(foto, (passou) => { if (!passou) setTimeout(() => { if (!mexeu) tampas.click(); }, 500); }, 0.75);
  }
  for (const e of $$('.elenco')) {
    const fila = $('.fila', e), palco = $('.elenco-foto', e), botao = $('.elenco-botao', e);
    if (fila) abrir(fila, $$('.ator', fila), 'chega', 70, 0.3);
    const fica = palco && 'fica' in palco.dataset;
    if (!botao || (fica && e.dataset.elenco !== 'articulados')) continue;
    let mexeu = false;
    for (const t of ['pointerdown', 'keydown']) e.addEventListener(t, () => { mexeu = true; }, { once: true });
    aoVer(palco, (passou) => { if (!passou) setTimeout(() => {
      if (mexeu) return;
      botao.click();
      if (fica) setTimeout(() => { if (!mexeu) botao.click(); }, 1300);
    }, 700); }, 0.8);
  }
  abrir($('.tiras'), $$('.tira'), matchMedia('(max-width:700px)').matches ? 'abre' : 'abre de-cima', 120, 0.3);
}

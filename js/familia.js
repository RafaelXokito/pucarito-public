import { $, $$, parado } from './util.js';
async function trocar(img, nome) {
  const src = `img/${nome}.webp`;
  if (img.dataset.quer === nome || (!img.dataset.quer && img.getAttribute('src') === src)) return;
  img.dataset.quer = nome;
  const nova = img.cloneNode();
  nova.loading = 'eager';
  nova.srcset = `img/${nome}-800.webp 800w, ${src} ${img.getAttribute('width')}w`; nova.src = src;
  await nova.decode().catch(() => {});
  if (img.dataset.quer !== nome) return;
  img.srcset = nova.srcset; img.src = src;
  if (parado.matches) return;
  nova.srcset = ''; nova.removeAttribute('srcset');
  img.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
}

export function familia(seccao, F) {
  const nomes = $$('.nomes a', seccao), fichas = $$('.peca-ficha', seccao), cena = $('.familia-foto', seccao);

  function pintar(cor) {
    seccao.dataset.cor = cor;
    seccao.dataset.chao = `sala-${cor}`;
    for (const img of $$(`img[data-${cor}]`, seccao)) trocar(img, img.dataset[cor]);
    $('img', cena).alt = (cor === 'lilas' && cena.dataset.altLilas) || cena.dataset.alt;
    dispatchEvent(new Event('scroll'));
  }
  pintar(F.cor_inicial);
  $('.familia-cores', seccao).addEventListener('change', (e) => pintar(e.target.value));
  let atual = 0;
  function mostrar(i, foco) {
    atual = (i + fichas.length) % fichas.length;
    fichas.forEach((f, k) => f.classList.toggle('em-cena', k === atual));
    nomes.forEach((a, k) => { a.setAttribute('aria-selected', k === atual); a.tabIndex = k === atual ? 0 : -1; });
    if (foco) nomes[atual].focus({ preventScroll: true });
  }
  const lista = $('.nomes', seccao);
  lista.setAttribute('role', 'tablist');
  nomes.forEach((a, i) => {
    a.setAttribute('role', 'tab');
    a.setAttribute('aria-controls', fichas[i].id);
    fichas[i].setAttribute('role', 'tabpanel');
    fichas[i].setAttribute('aria-labelledby', a.id);
    a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); mostrar(i); });
  });
  lista.addEventListener('keydown', (e) => {
    const n = { ArrowDown: atual + 1, ArrowRight: atual + 1, ArrowUp: atual - 1, ArrowLeft: atual - 1, Home: 0, End: fichas.length - 1, ' ': atual }[e.key];
    if (n === undefined) return;
    e.preventDefault(); mostrar(n, true);
  });
  mostrar(0);
  for (const f of fichas) $('.opcoes', f)?.addEventListener('change', (e) => {
    const segunda = e.target !== $('.opcoes input', f);
    $('.peca-foto', f).classList.toggle('virada', segunda);
    
    
  });
}

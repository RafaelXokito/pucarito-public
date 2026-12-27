import { $, $$, h, base, parado } from './util.js';

const CURVA = 'cubic-bezier(.22,1,.36,1)';
export function montar(lugar) {
  const falas = $$('.fala', lugar), atores = $$('.ator', lugar), seccao = lugar.closest('section');
  if (!falas.length) return;
  const varios = falas.length > 1, fila = $('.fila', lugar), figura = $('.elenco-foto', lugar), botao = $('.elenco-botao', lugar);
  const { frente, outra, lado, largura } = figura.dataset, fica = 'fica' in figura.dataset;
  let atual = 0, volta = 0, toque = null, deslizou = false, virado = false;

  const imagem = (slug, vista, alt) => h('img', {
    sizes: `(max-width:700px) 100vw, ${largura}`, srcset: `img/${base(slug, vista)}-800.webp 800w, img/${base(slug, vista)}.webp ${lado}w`,
    src: `img/${base(slug, vista)}.webp`, width: lado, height: lado, alt, decoding: 'async',
  });
  function segunda(pose, slug, ja) {
    if (!botao) return;
    const m = imagem(slug, outra, '');
    m.className = fica ? 'segunda' : 'premida';
    if (!ja) m.loading = 'lazy';
    pose.append(m);
  }
  const rotulo = () => (fica ? (virado ? botao.dataset.ativo : botao.dataset.parado) : falas[atual].dataset.botao || botao.dataset.parado);
  function descrever(pose) {
    const d = falas[atual].dataset;
    pose.firstChild.alt = virado ? '' : d.alt;
    if (fica && botao) pose.lastChild.alt = virado ? d.alt2 : '';
  }

  function clique() {
    clearTimeout(volta);
    if (fica) {
      virado = !virado;
      figura.classList.toggle('virada', virado);
      botao.textContent = rotulo();
      return descrever(figura.lastElementChild);
    }
    figura.classList.add('em-baixo');
    botao.textContent = botao.dataset.ativo;
    volta = setTimeout(() => {
      figura.classList.remove('em-baixo');
      volta = setTimeout(() => { botao.textContent = rotulo(); }, 700);
    }, 220);
  }

  function marcar() {
    falas.forEach((f, k) => { f.classList.toggle('em-cena', k === atual); f.inert = k !== atual; });
    atores.forEach((a, k) => { a.setAttribute('aria-selected', k === atual); a.tabIndex = k === atual ? 0 : -1; });
    if (botao) botao.textContent = rotulo();
    const { fundo } = falas[atual].dataset;
    if (fundo) { seccao.style.setProperty('--chao', fundo); seccao.dataset.tom = fundo; } else { seccao.style.removeProperty('--chao'); delete seccao.dataset.tom; }
    dispatchEvent(new Event('scroll'));
  }
  async function chamar(i, foco) {
    i = (i + falas.length) % falas.length;
    if (foco) atores[i].focus({ preventScroll: true });
    if (i === atual) return;
    const de = i > atual ? 1 : -1, { slug, alt } = falas[i].dataset;
    atual = i;
    clearTimeout(volta);
    figura.classList.remove('em-baixo');
    marcar();
    const nova = h('div.pose', {}, imagem(slug, frente, alt));
    segunda(nova, slug, true);
    await (virado ? nova.lastChild : nova.firstChild).decode().catch(() => {});
    if (atual !== i) return;
    const velhas = [...figura.children];
    figura.append(nova);
    descrever(nova);
    if (parado.matches) return velhas.forEach((v) => v.remove());
    nova.animate([{ opacity: 0, transform: `translateX(${de * 5}%)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: CURVA }).finished
      .then(() => velhas.forEach((v) => v.remove())).catch(() => {});
  }

  if (varios) {
    fila.setAttribute('role', 'tablist');
    atores.forEach((a, i) => {
      a.setAttribute('role', 'tab');
      a.setAttribute('aria-controls', falas[i].id);
      falas[i].setAttribute('role', 'tabpanel');
      falas[i].setAttribute('aria-labelledby', a.id);
      a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); chamar(i); });
    });
    fila.addEventListener('keydown', (e) => {
      const n = { ArrowRight: atual + 1, ArrowLeft: atual - 1, Home: 0, End: falas.length - 1, ' ': atual }[e.key];
      if (n === undefined) return;
      e.preventDefault(); chamar(n, true);
    });
  }
  figura.addEventListener('pointerdown', (e) => { deslizou = false; toque = varios && e.pointerType !== 'mouse' ? { x: e.clientX, y: e.clientY } : null; });
  figura.addEventListener('pointermove', (e) => {
    if (!toque) return;
    const dx = e.clientX - toque.x;
    if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(e.clientY - toque.y)) return;
    toque = null; deslizou = true; chamar(atual + (dx < 0 ? 1 : -1));
  });
  if (botao) {
    figura.classList.add('de-premir');
    figura.addEventListener('click', () => { if (!deslizou) clique(); });
    botao.addEventListener('click', clique);
    segunda(figura.firstElementChild, falas[0].dataset.slug, false);
  }
  marcar();
}

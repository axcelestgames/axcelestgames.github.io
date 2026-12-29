// Monta a página a partir do conteudo.js e anima o céu e o emblema.
(() => {
  const criar = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };

  for (const j of JOGOS) {
    const art = criar('article', 'jogo');
    art.style.setProperty('--cor', j.cor || '#3fe3ff');
    art.dataset.mundo = j.mundo || 'ceu';
    art.dataset.fundo = j.fundo || '#070817';
    art.dataset.acento = j.cor || '#3fe3ff';
    const capa = criar('div', 'capa');
    const img = criar('img');
    img.src = j.capa; img.alt = 'Capa de ' + j.nome; img.loading = 'lazy';
    capa.append(img);
    const info = criar('div');
    info.append(criar('h3', '', j.nome), criar('p', 'status', j.status), criar('p', 'desc', j.descricao));
    if (j.link) {
      const a = criar('a', 'botao', j.botao || 'Ver mais');
      a.href = j.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      info.append(a);
    }
    art.append(capa, info);
    document.getElementById('jogos').append(art);
  }

  for (const d of DIARIO) {
    const li = criar('li');
    const quando = criar('time', '', d.data.split('-').reverse().join('/'));
    quando.dateTime = d.data;
    const corpo = criar('div');
    corpo.append(criar('h3', '', d.titulo), criar('p', '', d.texto));
    li.append(quando, corpo);
    document.getElementById('entradas').append(li);
  }

  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nitidez = () => Math.min(devicePixelRatio || 1, 2);

  // ===== mundos: o fundo muda conforme o jogo que está na tela =====
  const raiz = document.documentElement;
  raiz.classList.add('js');
  const jogos = [...document.querySelectorAll('.jogo')];
  const observar = new IntersectionObserver(lista => lista.forEach(x => x.isIntersecting && x.target.classList.add('visto')),
    {threshold: .2});
  jogos.forEach(el => observar.observe(el));

  const forca = {ceu: 1, cinzas: 0, neon: 0};
  let mundo = 'ceu';
  function escolherMundo() {
    const meio = innerHeight / 2;
    const el = jogos.find(j => { const r = j.getBoundingClientRect(); return r.top < meio && r.bottom > meio; });
    mundo = el ? el.dataset.mundo : 'ceu';
    raiz.style.setProperty('--fundo', el ? el.dataset.fundo : '#070817');
    raiz.style.setProperty('--acento', el ? el.dataset.acento : '#ff3fb4');
  }
  addEventListener('scroll', escolherMundo, {passive: true});
  addEventListener('resize', escolherMundo);
  escolherMundo();

  let mx = innerWidth * .7, my = innerHeight * .4;
  addEventListener('pointermove', ev => { mx = ev.clientX; my = ev.clientY; }, {passive: true});

  const ceu = document.getElementById('ceu'), c = ceu.getContext('2d');
  const graos = Array.from({length: 130}, () => [Math.random(), Math.random(), Math.random()]);

  const desenhos = {
    ceu(t, w, h, f) {
      for (const [x, y, z] of graos) {
        const py = ((y * h - scrollY * z * .25) % h + h) % h;
        c.globalAlpha = f * (.25 + .55 * z * (.7 + .3 * Math.sin(t / 700 + x * 40)));
        c.fillStyle = x > .5 ? '#3fe3ff' : '#ff3fb4';
        c.fillRect(x * w, py, 1 + z * 1.6, 1 + z * 1.6);
      }
    },
    // brasas subindo, cinza caindo e o facho de uma lanterna que falha
    cinzas(t, w, h, f) {
      const falha = Math.sin(t / 2300) > .97 && Math.sin(t / 45) > 0 ? .15 : 1;
      const luz = c.createRadialGradient(mx, my, 10, mx, my, 260);
      luz.addColorStop(0, 'rgba(255,214,150,.17)');
      luz.addColorStop(1, 'rgba(255,214,150,0)');
      c.globalAlpha = f * falha; c.fillStyle = luz; c.fillRect(0, 0, w, h);
      const chao = c.createLinearGradient(0, h, 0, h * .55);
      chao.addColorStop(0, 'rgba(255,70,20,.28)');
      chao.addColorStop(1, 'rgba(255,70,20,0)');
      c.globalAlpha = f; c.fillStyle = chao; c.fillRect(0, h * .55, w, h * .45);
      graos.forEach(([x, y, z], i) => {
        const brasa = i % 3 !== 0;
        const v = (t / 1000) * (brasa ? .05 + z * .11 : -.02 - z * .03);
        const py = (((y - v) % 1) + 1) % 1 * h;
        const px = x * w + Math.sin(t / 900 + i) * (brasa ? 18 : 40);
        c.globalAlpha = f * (brasa ? .3 + .6 * z : .25);
        c.fillStyle = brasa ? (z > .6 ? '#ffb347' : '#ff5a24') : '#b9aaa4';
        c.beginPath(); c.arc(px, py, brasa ? .8 + z * 2 : 1 + z * 3, 0, 7); c.fill();
      });
    },
    // chão de grade correndo, horizonte e riscos de luz
    neon(t, w, h, f) {
      const hz = h * .62;
      c.lineWidth = 1.3;
      c.strokeStyle = '#3fe3ff'; c.globalAlpha = f * .28; c.beginPath();
      for (let i = -12; i <= 12; i++) { c.moveTo(w / 2 + i * 14, hz); c.lineTo(w / 2 + i * w * .16, h); }
      c.stroke();
      c.strokeStyle = '#ff3fb4';
      for (let i = 0; i < 12; i++) {
        const p = ((i / 12 + t / 2600) % 1) ** 2.2;
        c.globalAlpha = f * (.12 + p * .5);
        c.beginPath(); c.moveTo(0, hz + p * (h - hz)); c.lineTo(w, hz + p * (h - hz)); c.stroke();
      }
      graos.slice(0, 26).forEach(([x, y, z], i) => {
        const px = ((x + t / 1000 * (.12 + z * .35)) % 1.3) * w - w * .15;
        const py = y * hz, comp = 30 + z * 110;
        const risco = c.createLinearGradient(px - comp, py, px, py);
        risco.addColorStop(0, 'rgba(0,0,0,0)');
        risco.addColorStop(1, i % 2 ? '#3fe3ff' : '#ff3fb4');
        c.globalAlpha = f * .7; c.fillStyle = risco; c.fillRect(px - comp, py, comp, 1 + z * 2);
      });
    }
  };

  function pintarCeu(t) {
    const w = innerWidth, h = innerHeight, r = nitidez();
    if (ceu.width !== w * r || ceu.height !== h * r) { ceu.width = w * r; ceu.height = h * r; }
    c.setTransform(r, 0, 0, r, 0, 0);
    c.clearRect(0, 0, w, h);
    const tempo = parado ? 0 : t;
    for (const nome in forca) {
      forca[nome] += ((nome === mundo ? 1 : 0) - forca[nome]) * (parado ? 1 : .05);
      if (forca[nome] > .01) desenhos[nome](tempo, w, h, forca[nome]);
    }
    c.globalAlpha = 1;
  }

  // emblema montado a partir de estilhaços
  const tela = document.getElementById('emblema'), e = tela.getContext('2d');
  const logo = new Image();
  let cacos = [], inicio = null;
  function cortar() {
    const cols = 8, lins = 5, pts = [];
    for (let y = 0; y <= lins; y++) pts.push(Array.from({length: cols + 1}, (_, x) => [
      (x + (x && x < cols ? Math.random() * .6 - .3 : 0)) / cols,
      (y + (y && y < lins ? Math.random() * .6 - .3 : 0)) / lins]));
    cacos = [];
    for (let y = 0; y < lins; y++) for (let x = 0; x < cols; x++) {
      const [a, b, d, f] = [pts[y][x], pts[y][x + 1], pts[y + 1][x + 1], pts[y + 1][x]];
      for (const tri of [[a, b, d], [a, d, f]]) {
        const ang = Math.random() * Math.PI * 2;
        cacos.push({tri, dx: Math.cos(ang), dy: Math.sin(ang), giro: Math.random() * 6 - 3, espera: Math.random() * .6});
      }
    }
  }
  function pintarEmblema(t) {
    if (!logo.complete || !logo.naturalWidth) return;
    const w = tela.clientWidth, h = tela.clientHeight, r = nitidez();
    if (tela.width !== Math.round(w * r)) { tela.width = Math.round(w * r); tela.height = Math.round(h * r); }
    if (inicio === null) inicio = t;
    const passou = parado ? 9 : (t - inicio) / 1000;
    const lw = w * .92, lh = lw * logo.naturalHeight / logo.naturalWidth;
    const ox = (w - lw) / 2, oy = (h - lh) / 2 + (parado ? 0 : Math.sin(t / 900) * 5);
    e.setTransform(r, 0, 0, r, 0, 0);
    e.clearRect(0, 0, w, h);
    if (passou > 2) { e.drawImage(logo, ox, oy, lw, lh); return; }
    for (const k of cacos) {
      const p = Math.min(Math.max((passou - k.espera) / 1.3, 0), 1), solto = Math.pow(1 - p, 4);
      const pts = k.tri.map(([x, y]) => [x * lw, y * lh]);
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      e.save();
      e.globalAlpha = Math.min(p * 3, 1);
      e.translate(ox + cx + k.dx * solto * w, oy + cy + k.dy * solto * w);
      e.rotate(k.giro * solto);
      e.beginPath();
      pts.forEach(([x, y], i) => e[i ? 'lineTo' : 'moveTo']((x - cx) * 1.015, (y - cy) * 1.015));
      e.clip();
      e.drawImage(logo, -cx, -cy, lw, lh);
      e.restore();
    }
  }
  const remontar = () => { cortar(); inicio = null; };
  tela.tabIndex = 0;
  tela.addEventListener('click', remontar);
  tela.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); remontar(); } });
  cortar();
  logo.src = 'img/emblema.webp';

  (function quadro(t) { pintarCeu(t); pintarEmblema(t); requestAnimationFrame(quadro); })(0);
})();

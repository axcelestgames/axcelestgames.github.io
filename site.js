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
    img.src = j.capa; img.alt = 'Arte de ' + j.nome; img.width = img.height = 1024;
    capa.append(img);
    // detalhes vivos sobre a arte: janela, lanterna e um par de olhos
    if (j.mundo === 'cinzas') capa.append(criar('i', 'janela'), criar('i', 'lanterna'), criar('i', 'olhos'));
    const info = criar('div');
    info.append(criar('h3', '', j.nome), criar('p', 'status', j.status), criar('p', 'desc', j.descricao));
    if (j.link) {
      const a = criar('a', 'botao', j.botao || 'Ver mais');
      a.href = j.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      info.append(a);
    }
    art.append(capa, info);
    if (j.video || (j.imagens || []).length) {
      const midia = criar('div', 'midia');
      if (j.video) {
        const v = criar('video');
        v.src = j.video; v.poster = j.poster || ''; v.controls = true; v.preload = 'none'; v.playsInline = true;
        v.setAttribute('aria-label', 'Vídeo de ' + j.nome);
        midia.append(v);
      }
      (j.imagens || []).forEach((caminho, i) => {
        const a = criar('a'); a.href = caminho; a.target = '_blank';
        const foto = criar('img'); foto.src = caminho; foto.loading = 'lazy';
        foto.alt = 'Cena ' + (i + 1) + ' de ' + j.nome;
        a.append(foto); midia.append(a);
      });
      art.append(midia);
    }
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
    {threshold: .08});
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

  let tiros = [], inimigos = [], faiscas = [], naveY = innerHeight / 2, ultimoTiro = 0, ultimoInimigo = 0;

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
    // a batalha do Neon Vanguard: sol, planetas, a nave que segue o dedo e os inimigos
    neon(t, w, h, f) {
      const agora = t / 1000;
      const brilho = (x, y, r, cor) => {
        const g = c.createRadialGradient(x, y, r * .1, x, y, r);
        g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      };
      c.globalAlpha = f * .5;
      brilho(w * .8, h * .25, Math.max(w, h) * .45, 'rgba(120,30,190,.55)');
      brilho(w * .15, h * .75, Math.max(w, h) * .4, 'rgba(20,110,230,.5)');
      c.globalAlpha = f * .85;
      brilho(w * .08, h * .14, 70, 'rgba(255,214,90,1)');
      const planeta = (x, y, r, a, b) => {
        const g = c.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r);
        g.addColorStop(0, a); g.addColorStop(1, b);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      };
      c.globalAlpha = f * .6;
      planeta(w * .93, h * .8 + Math.sin(agora * .3) * 8, Math.min(w, h) * .12, '#e9b98a', '#5a2a1a');
      planeta(w * .42, h * .08, 16, '#7fe0c0', '#0d3b6b');
      for (const [x, y, z] of graos) {          // estrelas passando rápido
        const px = (((x - agora * (.03 + z * .09)) % 1) + 1) % 1 * w;
        c.globalAlpha = f * (.25 + z * .5); c.fillStyle = '#dff6ff';
        c.fillRect(px, y * h, 2 + z * z * 22, 1 + z);
      }
      // a nave fica na borda esquerda e acompanha a altura do dedo ou do mouse
      naveY += (Math.min(Math.max(my, 80), h - 60) - naveY) * .06;
      const nx = Math.max(34, w * .045);
      if (agora - ultimoTiro > .22) { tiros.push({x: nx + 20, y: naveY}); ultimoTiro = agora; }
      if (agora - ultimoInimigo > .9) {
        const lados = [3, 4, 5, 8][Math.random() * 4 | 0];
        inimigos.push({x: w + 30, y: 70 + Math.random() * (h - 130), lados, v: 1.2 + Math.random() * 1.8});
        ultimoInimigo = agora;
      }
      c.globalAlpha = f * .9;
      c.fillStyle = '#6ff0ff';
      tiros.forEach(p => { p.x += 11; c.fillRect(p.x, p.y - 1.5, 18, 3); });
      const cores = {3: '#ffa531', 4: '#ff4747', 5: '#b35cff', 8: '#3fe8c8'};
      inimigos.forEach(e => {
        e.x -= e.v;
        e.y += Math.sin(agora * 2 + e.v * 9) * .7;
        const acerto = tiros.find(p => Math.abs(p.x - e.x) < 22 && Math.abs(p.y - e.y) < 24);
        if (acerto) {
          e.morto = true; acerto.x = w * 2;
          for (let i = 0; i < 14; i++) faiscas.push({x: e.x, y: e.y, a: i / 14 * 6.28, vida: 1, cor: cores[e.lados]});
        }
        c.fillStyle = cores[e.lados]; c.beginPath();
        const pontas = e.lados === 8 ? 16 : e.lados;
        for (let i = 0; i < pontas; i++) {
          const ang = i / pontas * 6.283 + agora * (e.lados === 8 ? 1.2 : .6);
          const raio = e.lados === 8 && i % 2 ? 9 : 18;
          c[i ? 'lineTo' : 'moveTo'](e.x + Math.cos(ang) * raio, e.y + Math.sin(ang) * raio);
        }
        c.closePath(); c.fill();
      });
      faiscas.forEach(p => {
        p.vida -= .03; p.x += Math.cos(p.a) * 3; p.y += Math.sin(p.a) * 3;
        c.globalAlpha = f * Math.max(p.vida, 0); c.fillStyle = p.cor; c.fillRect(p.x, p.y, 3, 3);
      });
      c.globalAlpha = f;
      c.fillStyle = '#3fe3ff';
      c.beginPath(); c.moveTo(nx + 22, naveY); c.lineTo(nx - 14, naveY - 15); c.lineTo(nx - 6, naveY); c.lineTo(nx - 14, naveY + 15); c.fill();
      c.strokeStyle = '#3fe3ff'; c.lineWidth = 1.5; c.globalAlpha = f * .5;
      c.beginPath(); c.arc(nx, naveY, 26, 0, 7); c.stroke();
      tiros = tiros.filter(p => p.x < w);
      inimigos = inimigos.filter(e => !e.morto && e.x > -40);
      faiscas = faiscas.filter(p => p.vida > 0);
    }
  };

  function pintarCeu(t) {
    const w = innerWidth, h = innerHeight, r = nitidez();
    if (ceu.width !== w * r || ceu.height !== h * r) { ceu.width = w * r; ceu.height = h * r; }
    c.setTransform(r, 0, 0, r, 0, 0);
    c.clearRect(0, 0, w, h);
    const tempo = parado ? 0 : t;
    if (parado) { tiros = []; inimigos = []; }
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

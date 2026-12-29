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

  // céu de estrelas (celest)
  const ceu = document.getElementById('ceu'), c = ceu.getContext('2d');
  const estrelas = Array.from({length: 130}, () => [Math.random(), Math.random(), Math.random()]);
  function pintarCeu(t) {
    const w = innerWidth, h = innerHeight, r = nitidez();
    if (ceu.width !== w * r || ceu.height !== h * r) { ceu.width = w * r; ceu.height = h * r; }
    c.setTransform(r, 0, 0, r, 0, 0);
    c.clearRect(0, 0, w, h);
    for (const [x, y, z] of estrelas) {
      const py = ((y * h - scrollY * z * .25) % h + h) % h;
      c.globalAlpha = .25 + .55 * z * (parado ? 1 : .7 + .3 * Math.sin(t / 700 + x * 40));
      c.fillStyle = x > .5 ? '#3fe3ff' : '#ff3fb4';
      c.fillRect(x * w, py, 1 + z * 1.6, 1 + z * 1.6);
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

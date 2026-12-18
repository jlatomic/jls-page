const http = require('http');

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matrix — José Luis Sirera</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    height: 100%;
    overflow: hidden;
    background: #000;
    font-family: 'Courier New', monospace;
  }
  #matrix {
    position: fixed;
    inset: 0;
    display: block;
  }
  #overlay {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    z-index: 2;
  }
  #name {
    display: flex;
    gap: 0.12em;
    font-size: clamp(24px, 7vw, 92px);
    font-weight: bold;
    letter-spacing: 0.06em;
    color: #00ff66;
    text-shadow: 0 0 8px #00ff66, 0 0 18px #00ff66, 0 0 38px #00aa44;
    white-space: nowrap;
  }
  .letter {
    opacity: 0;
    transition: opacity .18s ease-out;
    position: relative;
  }
  .letter.space { width: 0.35em; }
  .letter.visible { opacity: 1; }
  .letter.flash {
    color: #e6ffe6;
    text-shadow: 0 0 12px #fff, 0 0 28px #00ff66, 0 0 55px #00ff66;
  }
</style>
</head>
<body>
  <canvas id="matrix"></canvas>
  <div id="overlay"><div id="name"></div></div>
  <script>
    // ---------- Lluvia Matrix ----------
    const canvas = document.getElementById('matrix');
    const ctx = canvas.getContext('2d');
    const FONT_SIZE = 16;
    const CHARS = 'アァカサタナハマヤラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユルグズヅブプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨロヲゴゾドボポヴッンABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=<>'.split('');

    let w, h, cols, drops;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cols = Math.floor(w / FONT_SIZE);
      drops = new Array(cols).fill(0).map(() => Math.random() * (h / FONT_SIZE) | 0);
    }

    function drawRain() {
      // Estela: pintamos semitransparente para que las letras se desvanezcan
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = FONT_SIZE + 'px monospace';

      for (let i = 0; i < cols; i++) {
        const ch = CHARS[Math.random() * CHARS.length | 0];
        const x = i * FONT_SIZE;
        const y = drops[i] * FONT_SIZE;

        // 2% de "destellos" blancos para dar variedad
        if (Math.random() < 0.02) {
          ctx.fillStyle = '#d8ffd8';
          ctx.shadowBlur = 12;
        } else {
          ctx.fillStyle = '#00ff66';
          ctx.shadowBlur = 5;
        }
        ctx.shadowColor = '#00ff66';
        ctx.fillText(ch, x, y);

        if (y > h && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 0.5 + Math.random() * 0.6;
      }
      ctx.shadowBlur = 0;
    }

    resize();
    window.addEventListener('resize', resize);
    setInterval(drawRain, 33);

    // ---------- Nombre ----------
    const NAME = 'JOSÉ LUIS SIRERA';
    const nameEl = document.getElementById('name');
    const letters = [];

    for (const ch of NAME) {
      const span = document.createElement('span');
      span.className = 'letter';
      if (ch === ' ') {
        span.classList.add('space');
        span.textContent = '\\u00A0';
      } else {
        span.textContent = CHARS[Math.random() * CHARS.length | 0];
      }
      nameEl.appendChild(span);
      letters.push({ el: span, final: ch });
    }

    function scramble(el, ms, done) {
      const t0 = performance.now();
      const id = setInterval(() => {
        el.textContent = CHARS[Math.random() * CHARS.length | 0];
        if (performance.now() - t0 >= ms) {
          clearInterval(id);
          done();
        }
      }, 45);
    }

    function run() {
      letters.forEach(l => {
        l.el.classList.remove('visible', 'flash');
        if (l.final !== ' ') l.el.textContent = CHARS[Math.random() * CHARS.length | 0];
      });

      let i = 0;
      (function next() {
        if (i >= letters.length) { setTimeout(reset, 2600); return; }
        const l = letters[i];
        if (l.final === ' ') {
          l.el.classList.add('visible');
          i++;
          return setTimeout(next, 100);
        }
        scramble(l.el, 420 + Math.random() * 180, () => {
          l.el.textContent = l.final;
          l.el.classList.add('visible', 'flash');
          setTimeout(() => l.el.classList.remove('flash'), 320);
          i++;
          setTimeout(next, 180);
        });
      })();
    }

    function reset() {
      letters.forEach(l => {
        l.el.classList.remove('visible', 'flash');
        if (l.final !== ' ') l.el.textContent = CHARS[Math.random() * CHARS.length | 0];
      });
      setTimeout(run, 500);
    }

    setTimeout(run, 1200);
  </script>
</body>
</html>`;

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 8002;

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}).listen(PORT, HOST, () => {
  console.log(`Matrix en http://${HOST}:${PORT}`);
});

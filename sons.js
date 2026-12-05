'use strict';

const Sons = (() => {
  let ctx = null;

  function criarContexto() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!ctx || ctx.state === 'closed') ctx = new Ctx();
    return ctx;
  }

  // Firefox/Safari só deixam o áudio começar dentro de um gesto do usuário.
  // Por isso o contexto é criado e liberado no primeiro clique/toque/tecla,
  // antes de qualquer som ser pedido (ex.: depois do pop-up do microfone).
  function liberarAudio() {
    try {
      const c = criarContexto();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    } catch (e) { /* ignora */ }
  }
  ['pointerdown', 'click', 'touchend', 'keydown'].forEach((ev) => {
    window.addEventListener(ev, liberarAudio, { capture: true, passive: true });
  });

  async function obterContexto() {
    const c = criarContexto();
    if (!c) return null;
    if (c.state === 'suspended') {
      // Não espera para sempre: se o navegador não liberar, simplesmente não toca
      await Promise.race([c.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    }
    return c.state === 'running' ? c : null;
  }

  function nota(c, freq, inicio, duracao, ganhoMax = 0.22, tipo = 'sine', corteFiltro = 2200) {
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const filtro = c.createBiquadFilter();
    const env = c.createGain();

    osc1.type = tipo;
    osc1.frequency.setValueAtTime(freq, inicio);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, inicio);
    const ganhoHarm = c.createGain();
    ganhoHarm.gain.setValueAtTime(0.18, inicio);

    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(corteFiltro, inicio);
    filtro.frequency.exponentialRampToValueAtTime(Math.max(400, corteFiltro * 0.45), inicio + duracao);

    env.gain.setValueAtTime(0.0001, inicio);
    env.gain.linearRampToValueAtTime(ganhoMax, inicio + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

    osc1.connect(filtro);
    osc2.connect(ganhoHarm);
    ganhoHarm.connect(filtro);
    filtro.connect(env);
    env.connect(c.destination);

    osc1.start(inicio);
    osc2.start(inicio);
    osc1.stop(inicio + duracao + 0.02);
    osc2.stop(inicio + duracao + 0.02);
  }

  const efeitos = {
    vozEntrar(c, t) {
      nota(c, 523.25, t,        0.16, 0.18, 'triangle', 2400);
      nota(c, 659.25, t + 0.06, 0.18, 0.20, 'triangle', 2600);
      nota(c, 783.99, t + 0.12, 0.28, 0.22, 'sine',     2800);
      nota(c, 987.77, t + 0.14, 0.30, 0.09, 'sine',     2800);
    },
    vozSair(c, t) {
      nota(c, 783.99, t,        0.14, 0.18, 'triangle', 2000);
      nota(c, 659.25, t + 0.06, 0.16, 0.16, 'triangle', 1700);
      nota(c, 523.25, t + 0.12, 0.26, 0.18, 'sine',     1400);
    },
    parEntrouVoz(c, t) {
      nota(c, 587.33, t,        0.11, 0.12, 'sine', 2000);
      nota(c, 880.00, t + 0.06, 0.18, 0.14, 'sine', 2200);
    },
    parSaiuVoz(c, t) {
      nota(c, 783.99, t,        0.11, 0.11, 'sine', 1800);
      nota(c, 587.33, t + 0.06, 0.18, 0.12, 'sine', 1500);
    },
    entrouSala(c, t) {
      nota(c, 659.25, t,        0.14, 0.14, 'sine', 2600);
      nota(c, 830.61, t + 0.09, 0.16, 0.15, 'sine', 2800);
      nota(c, 987.77, t + 0.18, 0.30, 0.15, 'sine', 3000);
    },
    mensagem(c, t) {
      nota(c, 880.00, t,        0.09, 0.12, 'sine', 3000);
      nota(c, 1174.66, t + 0.07, 0.16, 0.12, 'sine', 3200);
    },
    mutar(c, t) {
      nota(c, 493.88, t,        0.08, 0.16, 'triangle', 1600);
      nota(c, 392.00, t + 0.05, 0.12, 0.16, 'triangle', 1400);
    },
    desmutar(c, t) {
      nota(c, 392.00, t,        0.08, 0.16, 'triangle', 1800);
      nota(c, 523.25, t + 0.05, 0.13, 0.18, 'triangle', 2200);
    },
    telaOn(c, t) {
      nota(c, 349.23, t,        0.22, 0.15, 'sine',     2200);
      nota(c, 440.00, t + 0.04, 0.24, 0.16, 'triangle', 2500);
      nota(c, 523.25, t + 0.08, 0.28, 0.18, 'sine',     2800);
      nota(c, 659.25, t + 0.11, 0.34, 0.15, 'sine',     3000);
    },
    telaOff(c, t) {
      nota(c, 659.25, t,        0.14, 0.15, 'sine',     2000);
      nota(c, 493.88, t + 0.05, 0.18, 0.15, 'triangle', 1600);
      nota(c, 392.00, t + 0.10, 0.24, 0.15, 'sine',     1300);
    },
    camOn(c, t) {
      nota(c, 587.33, t,        0.10, 0.15, 'sine', 2400);
      nota(c, 880.00, t + 0.05, 0.18, 0.16, 'sine', 2800);
    },
    camOff(c, t) {
      nota(c, 783.99, t,        0.10, 0.14, 'sine', 2000);
      nota(c, 523.25, t + 0.05, 0.16, 0.14, 'sine', 1600);
    }
  };

  async function tocar(nome) {
    try {
      const fn = efeitos[nome];
      if (!fn) return;
      const c = await obterContexto();
      if (!c) return;
      fn(c, c.currentTime + 0.01);
    } catch (e) {
      console.warn('Falha ao tocar som:', e);
    }
  }

  return { tocar };
})();
// "const" no topo de um script comum não cria window.Sons; o app.js checa window.Sons.
window.Sons = Sons;

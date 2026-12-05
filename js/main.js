/* Sobre Patas Pet's - esboço. Nada aqui salva ou envia dados. */
(function () {
  'use strict';

  /* ---------- Topo: fundo ao rolar ---------- */
  var topo = document.getElementById('topo');
  function aoRolar() { topo.classList.toggle('topo--rolou', window.scrollY > 8); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  /* ---------- Entrada da primeira dobra ---------- */
  var hero = document.getElementById('inicio');
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('pronto'); }); });

  var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temObs = 'IntersectionObserver' in window;

  /* ---------- Aparecer ao rolar ---------- */
  if (temObs && !semMovimento) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('rv--ok');
        obs.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });

    // cada grupo aparece em cascata (o atraso segue a posição entre os irmãos)
    var grupos = [
      ['.cabecalho, .nota-valores, .marcas-linha, .granel__fotos, .granel__texto, .como__foto, .onde__mapa, .onde__botoes, .chamada__texto, .galeria__dica, .faq', 'rv'],
      ['.cat, .dif, .passos li, .checks li, .info li, .depo li', 'rv'],
      ['.galeria li, .chamada__foto', 'rv--img']
    ];
    var alvos = [];
    grupos.forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (el) {
        var pos = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.classList.add(g[1]);
        el.style.transitionDelay = (pos % 4) * 90 + 'ms';
        el.addEventListener('transitionend', function limpar(e) {
          if (e.target !== el) return;
          el.style.transitionDelay = '';
          el.removeEventListener('transitionend', limpar);
        });
        obs.observe(el);
        alvos.push(el);
      });
    });
    document.querySelectorAll('.trilha').forEach(function (el) { obs.observe(el); });
    // segurança: se algo impedir o observador, mostra o que já está na tela
    setTimeout(function () {
      alvos.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('rv--ok'); });
    }, 2500);
  } else {
    document.querySelectorAll('.trilha').forEach(function (el) { el.classList.add('rv--ok'); });
  }

  /* ---------- Movimento suave das fotos ao rolar ---------- */
  var moveis = document.querySelectorAll('[data-px]');
  if (moveis.length && !semMovimento && 'translate' in document.documentElement.style) {
    var marcado = false;
    var mover = function () {
      marcado = false;
      var meio = window.innerHeight / 2;
      moveis.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        var y = (r.top + r.height / 2 - meio) * Number(el.dataset.px);
        el.style.translate = '0 ' + y.toFixed(1) + 'px';
      });
    };
    window.addEventListener('scroll', function () {
      if (!marcado) { marcado = true; requestAnimationFrame(mover); }
    }, { passive: true });
    mover();
  }

  /* ---------- Números que contam (nota e avaliações) ---------- */
  var contadores = document.querySelectorAll('[data-conta]');
  if (temObs && !semMovimento && contadores.length) {
    var obsConta = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        obsConta.unobserve(en.target);
        var el = en.target, fim = Number(el.dataset.conta), casas = (el.dataset.conta.split('.')[1] || '').length, inicio = null;
        var passo = function (t) {
          if (inicio === null) inicio = t;
          var p = Math.min((t - inicio) / 1400, 1);
          var v = fim * (1 - Math.pow(1 - p, 3));
          el.textContent = v.toFixed(casas).replace('.', ',');
          if (p < 1) requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
    }, { threshold: 0.6 });
    contadores.forEach(function (el) { obsConta.observe(el); });
  }

  /* ---------- Horário: destaca o dia de hoje e mostra se a loja está aberta ---------- */
  // CONFIRMAR com a cliente o horário de segunda a sexta (18h ou 19h) e ajustar aqui e no HTML.
  var HORARIOS = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 18] }; // 0 = domingo (fechado)
  var NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var status = document.getElementById('status');

  function agoraEmSaoPaulo() {
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var v = {};
      partes.forEach(function (p) { v[p.type] = p.value; });
      var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v.weekday);
      if (dia < 0) return null;
      return { dia: dia, hora: Number(v.hour) + Number(v.minute) / 60 };
    } catch (e) { return null; }
  }

  var agora = agoraEmSaoPaulo();
  if (agora && status) {
    document.querySelectorAll('.horarios [data-dias]').forEach(function (linha) {
      if (linha.dataset.dias.split(',').indexOf(String(agora.dia)) >= 0) linha.classList.add('hoje');
    });
    var h = HORARIOS[agora.dia];
    var texto;
    if (h && agora.hora >= h[0] && agora.hora < h[1]) {
      texto = 'Aberto agora · fecha às ' + h[1] + 'h';
    } else {
      status.classList.add('status--fechado');
      if (h && agora.hora < h[0]) {
        texto = 'Fechado agora · abre hoje às ' + h[0] + 'h';
      } else {
        var prox = agora.dia, passos = 0;
        do { prox = (prox + 1) % 7; passos++; } while (!HORARIOS[prox]);
        texto = 'Fechado agora · abre ' + (passos === 1 ? 'amanhã' : NOMES[prox]) + ' às ' + HORARIOS[prox][0] + 'h';
      }
    }
    status.textContent = texto;
    status.hidden = false;
  }

  /* ---------- Lightbox da galeria ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbWebp = document.getElementById('lightbox-webp');
  var lbLegenda = document.getElementById('lightbox-legenda');

  if (lb && typeof lb.showModal === 'function') {
    document.querySelectorAll('.galeria__item').forEach(function (item) {
      item.addEventListener('click', function () {
        var base = item.dataset.full;
        lbWebp.srcset = base + '.webp';
        lbImg.width = Number(item.dataset.w);
        lbImg.height = Number(item.dataset.h);
        lbImg.src = base + '.jpg';
        lbImg.alt = item.querySelector('img').alt;
        lbLegenda.textContent = item.dataset.legenda || '';
        lb.showModal();
      });
    });
    lb.querySelector('.lightbox__fechar').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }
})();

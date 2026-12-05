/* Sobre Patas Pet's - esboço. Nada aqui salva ou envia dados. */
(function () {
  'use strict';

  /* ---------- Topo: sombra ao rolar ---------- */
  var topo = document.getElementById('topo');
  function aoRolar() { topo.classList.toggle('topo--rolou', window.scrollY > 8); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  /* ---------- Aparecer ao rolar ---------- */
  var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !semMovimento) {
    var alvos = document.querySelectorAll('.cabecalho, .cat, .nota-valores, .granel__fotos, .granel__texto, .dif, .galeria li, .como__foto, .passos li, .faq details, .info li, .onde__mapa, .chamada__texto');
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('rv--ok');
        obs.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    alvos.forEach(function (el, i) {
      el.classList.add('rv');
      el.style.transitionDelay = (i % 4) * 80 + 'ms';
      obs.observe(el);
    });
    // segurança: se algo impedir o observador, mostra o que já está na tela
    setTimeout(function () {
      alvos.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('rv--ok'); });
    }, 2500);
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

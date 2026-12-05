/* Liga as animações só quando o script roda; se algo falhar, mostra tudo. */
document.documentElement.className = 'js';
setTimeout(function () { var h = document.getElementById('inicio'); if (h) h.classList.add('pronto'); }, 3000);

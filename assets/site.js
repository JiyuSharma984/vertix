/* ============ VERTIX WB-01 · shared behaviour ============ */
/* theme */
(function () {
  var saved = null;
  try { saved = localStorage.getItem('vertix_theme'); } catch (e) {}
  var t = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', t);
})();
function toggleTheme() {
  var r = document.documentElement;
  var t = r.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  r.setAttribute('data-theme', t);
  try { localStorage.setItem('vertix_theme', t); } catch (e) {}
}
/* page-out transition for internal page links */
document.addEventListener('click', function (e) {
  var a = e.target.closest('a');
  if (!a) return;
  var href = a.getAttribute('href') || '';
  if (!/\.html(#.*)?$/.test(href) || href.startsWith('http') || href.startsWith('//')) return;
  if (a.target === '_blank') return;
  e.preventDefault();
  document.body.classList.add('out');
  setTimeout(function () { location.href = href; }, 170);
});
document.addEventListener('DOMContentLoaded', function () {
  /* reveal on scroll */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: .1 });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
  /* counters */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      var b = en.target, to = +b.dataset.to, t0 = performance.now();
      (function step(t) {
        var p = Math.min((t - t0) / 1100, 1);
        b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .6 });
  document.querySelectorAll('[data-to]').forEach(function (el) { cio.observe(el); });
  /* scene image fade-ins (hero + every .fx scene) */
  document.querySelectorAll('.scene .bg img').forEach(function (im) {
    (im.decode ? im.decode() : Promise.resolve()).then(function () { im.classList.add('ld'); }).catch(function () { im.classList.add('ld'); });
  });
  /* film-caption reveals (FIG. blocks rise like titles) */
  var fio = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); fio.unobserve(en.target); } });
  }, { threshold: .25 });
  document.querySelectorAll('.figcap').forEach(function (el) { fio.observe(el); });
  /* hero parallax */
  var hbg = document.querySelector('.hero .bg');
  if (hbg && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('pointermove', function (e) {
      var mx = e.clientX / innerWidth - .5, my = e.clientY / innerHeight - .5;
      hbg.style.transform = 'translate(' + (mx * -14) + 'px,' + (my * -9) + 'px)';
    }, { passive: true });
  }
  /* scene parallax on scroll (subtle) */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var fxs = [].slice.call(document.querySelectorAll('.scene .bg'));
    if (fxs.length) {
      var ticking = false;
      addEventListener('scroll', function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          var vh = innerHeight;
          fxs.forEach(function (bg) {
            var r = bg.parentElement.getBoundingClientRect();
            if (r.bottom < 0 || r.top > vh) return;
            var p = (r.top + r.height / 2 - vh / 2) / vh;   /* -0.5..0.5-ish */
            bg.style.transform = 'translateY(' + (p * -60) + 'px)';
          });
        });
      }, { passive: true });
    }
  }
  /* topbar: links + background appear after leaving the hero */
  var tb = document.getElementById('topbar');
  if (tb) {
    var hero = document.getElementById('hero');
    var onScroll = function () {
      var past = hero ? hero.getBoundingClientRect().bottom < 120 : scrollY > 40;
      tb.classList.toggle('scrolled', past);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  /* progress bar */
  var prog = document.getElementById('prog');
  if (prog) addEventListener('scroll', function () {
    var h = document.documentElement;
    prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  }, { passive: true });
  /* back to top */
  var btt = document.getElementById('btt');
  if (btt) {
    addEventListener('scroll', function () { btt.classList.toggle('show', scrollY > 600); }, { passive: true });
    btt.onclick = function () { scrollTo({ top: 0, behavior: 'smooth' }); };
  }
  /* lightbox */
  var lb = document.getElementById('lb');
  if (lb) {
    var lbimg = lb.querySelector('img');
    document.querySelectorAll('.gal img, .mock img, .campus figure img, .strip img').forEach(function (im) {
      im.addEventListener('click', function () { lbimg.src = im.currentSrc || im.src; lb.classList.remove('hidden'); });
    });
    lb.addEventListener('click', function () { lb.classList.add('hidden'); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.add('hidden'); });
  }
});

/* mobile menu (index) */
(function(){
  var b=document.getElementById('mBtn'), n=document.getElementById('mNav');
  if(!b||!n) return;
  b.addEventListener('click',function(){
    var open=n.hidden; n.hidden=!open; b.setAttribute('aria-expanded',open?'true':'false');
  });
  n.addEventListener('click',function(e){ if(e.target.tagName==='A'){ n.hidden=true; b.setAttribute('aria-expanded','false'); }});
  addEventListener('resize',function(){ if(innerWidth>700){ n.hidden=true; b.setAttribute('aria-expanded','false'); }});
})();
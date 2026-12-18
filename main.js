/* CarFlow landing page — small, dependency-free interactions. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme ---------- */
  var THEME_KEY = 'carflow.site.theme';
  var themeBtn = document.getElementById('themeBtn');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, remember) {
    root.setAttribute('data-theme', theme);
    if (remember) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
    }
    var dark = theme === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
      themeBtn.setAttribute('title', dark ? 'الوضع النهاري' : 'الوضع الليلي');
    }
    if (themeColorMeta) themeColorMeta.setAttribute('content', dark ? '#070b14' : '#f6f8fd');
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
  applyTheme(savedTheme || 'dark', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------- Language (AR/FR) ---------- */
  var i18n = window.CARFLOW_SITE_I18N;
  if (i18n) {
    i18n.applyLang(i18n.currentLang());
    document.addEventListener('click', function (event) {
      var btn = event.target.closest ? event.target.closest('[data-lang-toggle]') : null;
      if (!btn) return;
      event.preventDefault();
      i18n.setLang(btn.getAttribute('data-lang') === 'fr' ? 'fr' : 'ar');
    });
  }

  /* ---------- Sticky nav + scroll progress ---------- */
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var toTop = document.getElementById('toTop');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-stuck', y > 12);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    if (toTop) toTop.classList.toggle('is-on', y > 600);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Mobile menu ---------- */
  var navLinks = document.getElementById('navLinks');
  var navToggle = document.getElementById('navToggle');
  var navToggleIcon = document.getElementById('navToggleIcon');

  function setMenuState(open) {
    if (!navLinks || !navToggle) return;
    navLinks.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    if (navToggleIcon) navToggleIcon.textContent = open ? 'close' : 'menu';
  }

  function closeMenu() {
    setMenuState(false);
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      setMenuState(!navLinks.classList.contains('is-open'));
    });
    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealItems.forEach(function (el, index) {
      el.style.transitionDelay = Math.min(index % 6, 5) * 60 + 'ms';
      revealObserver.observe(el);
    });
  }

  /* ---------- Number counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));

  function runCounter(el) {
    var target = Number(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var start = performance.now();
    var duration = 1300;

    function tick(now) {
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCounter);
    } else {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { counterObserver.observe(el); });
    }
  }

  /* ---------- Active section in nav ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));

  if (sections.length && links.length && 'IntersectionObserver' in window) {
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          var active = link.getAttribute('href') === '#' + entry.target.id;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (section) { activeObserver.observe(section); });
  }

  /* ---------- Image lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCap = document.getElementById('lightboxCap');
  var lightboxCount = document.getElementById('lightboxCount');
  var zoomLinks = Array.prototype.slice.call(document.querySelectorAll('a[data-zoom]'));
  var currentIndex = -1;
  var lastTrigger = null;

  function showSlide(index) {
    if (!lightbox || !lightboxImg || !zoomLinks.length) return;
    var total = zoomLinks.length;
    currentIndex = (index + total) % total;
    var link = zoomLinks[currentIndex];
    var img = link.querySelector('img');
    var figure = link.closest('figure');
    var caption = figure ? figure.querySelector('figcaption') : null;
    lightboxImg.src = link.getAttribute('href');
    lightboxImg.alt = img ? img.alt : '';
    if (lightboxCap) lightboxCap.textContent = caption ? caption.textContent : '';
    if (lightboxCount) lightboxCount.textContent = (currentIndex + 1) + ' / ' + total;
  }

  function openLightbox(index, trigger) {
    if (!lightbox) return;
    lastTrigger = trigger || null;
    showSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    var close = lightbox.querySelector('.lightbox__close');
    if (close) close.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    lastTrigger = null;
  }

  zoomLinks.forEach(function (link, index) {
    link.addEventListener('click', function (event) {
      if (!lightbox || !lightboxImg) return;
      event.preventDefault();
      openLightbox(index, link);
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', function (event) {
      if (event.target.closest('.lightbox__nav--prev')) { showSlide(currentIndex - 1); return; }
      if (event.target.closest('.lightbox__nav--next')) { showSlide(currentIndex + 1); return; }
      if (event.target === lightbox || event.target.closest('.lightbox__close') || event.target === lightboxImg) {
        closeLightbox();
      }
    });
    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeLightbox();
      else if (event.key === 'ArrowLeft') showSlide(currentIndex + 1);
      else if (event.key === 'ArrowRight') showSlide(currentIndex - 1);
      else if (event.key === 'Home') showSlide(0);
      else if (event.key === 'End') showSlide(zoomLinks.length - 1);
    });
  }

  /* ---------- Close other FAQ items (one open at a time) ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq details'));
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
})();

  /* ---------- Car brands marquee (What's New) ---------- */
  var brandsTrack = document.getElementById('brandsTrack');
  if (brandsTrack) {
    var BRANDS = ["Renault","Dacia","Peugeot","Citroën","DS","Volkswagen","Audi","BMW","Mercedes-Benz","Smart","Opel","Fiat","Alfa Romeo","Lancia","Abarth","Ferrari","Lamborghini","Maserati","Volvo","Saab","Polestar","Jaguar","Land Rover","Mini","Bentley","Rolls-Royce","Aston Martin","McLaren","Lotus","Porsche","Skoda","Seat","Cupra","Iveco","MAN","Scania","DAF","Lada","UAZ","Tofas","Toyota","Lexus","Honda","Acura","Nissan","Infiniti","Mitsubishi","Subaru","Mazda","Suzuki","Hyundai","Kia","Genesis","KGM","Isuzu","Hino","Fuso","Tata","Mahindra","Proton","Perodua","Daewoo","Ford","Chevrolet","GMC","Buick","Cadillac","Lincoln","Chrysler","Dodge","Ram","Jeep","Tesla","Rivian","Lucid","Fisker","BYD","Chery","Omoda","Jaecoo","Exeed","Jetour","Geely","MG","Haval","Great Wall","Tank","Ora","Wuling","Baojun","Changan","Deepal","Dongfeng","FAW","Hongqi","GAC","Aion","JAC","DFSK","Seres","Aito","Nio","Xpeng","Zeekr","Leapmotor","Li Auto","Maxus","Foton","JMC","Lifan","Zotye","Ashok Leyland","Iran Khodor"];
    var frag = document.createDocumentFragment();
    for (var pass = 0; pass < 2; pass++) {
      BRANDS.forEach(function (b) {
        var chip = document.createElement('span');
        chip.className = 'brands__chip';
        chip.textContent = b;
        chip.setAttribute('aria-hidden', pass === 1 ? 'true' : 'false');
        frag.appendChild(chip);
      });
    }
    brandsTrack.appendChild(frag);
  }

  /* ---------- Dynamic installer link from app/ ---------- */
  (function resolveAppDownload() {
    var downloadLinks = Array.prototype.slice.call(document.querySelectorAll('[data-app-download]'));
    if (!downloadLinks.length || typeof window.fetch !== 'function') return;

    var IGNORED_NAMES = {
      '.gitkeep': true,
      '.ds_store': true,
      'thumbs.db': true,
      'readme.md': true,
      'manifest.json': true,
      'index.json': true
    };
    var PREFERRED_EXTS = ['.exe', '.msi', '.msix', '.appx', '.zip', '.7z', '.rar', '.dmg', '.pkg', '.appimage', '.deb', '.tar.gz'];

    function isIgnored(name) {
      if (!name) return true;
      var lower = String(name).toLowerCase();
      return Boolean(IGNORED_NAMES[lower]) || lower.charAt(0) === '.';
    }

    function pickInstallerName(names) {
      var valid = names.filter(function (n) { return !isIgnored(n); });
      if (!valid.length) return null;
      for (var i = 0; i < PREFERRED_EXTS.length; i++) {
        var ext = PREFERRED_EXTS[i];
        for (var j = 0; j < valid.length; j++) {
          if (valid[j].toLowerCase().slice(-ext.length) === ext) {
            return valid[j];
          }
        }
      }
      return valid[0];
    }

    function applyInstaller(fileName) {
      if (!fileName) return;
      var href = 'app/' + encodeURIComponent(fileName);
      downloadLinks.forEach(function (link) {
        link.setAttribute('href', href);
        link.setAttribute('download', fileName);
        link.removeAttribute('target');
      });
    }

    fetch('app/manifest.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('no manifest');
        return res.json();
      })
      .then(function (data) {
        if (data && data.file && !isIgnored(data.file)) {
          applyInstaller(data.file);
          return null;
        }
        if (data && Array.isArray(data.files) && data.files.length) {
          var chosen = pickInstallerName(data.files);
          if (chosen) {
            applyInstaller(chosen);
            return null;
          }
        }
        throw new Error('empty manifest');
      })
      .catch(function () {
        var apiUrl = 'https://api.github.com/repos/theday01/Carflow---Car-Rental-Agency-Management/contents/app';
        fetch(apiUrl, { headers: { 'Accept': 'application/vnd.github+json' } })
          .then(function (res) { return res.ok ? res.json() : null; })
          .then(function (items) {
            if (!Array.isArray(items)) return;
            var fileNames = items
              .filter(function (item) { return item && item.type === 'file'; })
              .map(function (item) { return item.name; });
            var chosen = pickInstallerName(fileNames);
            if (chosen) applyInstaller(chosen);
          })
          .catch(function () { /* keep fallback href */ });
      });
  })();

  /* ---------- New Year: falling snow ---------- */
  (function snow() {
    var canvas = document.getElementById('snow');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var flakes = [];
    var W = 0, H = 0, dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(anywhere) {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : -8,
        r: 0.8 + Math.random() * 2.4,
        speed: 0.35 + Math.random() * 1.1,
        drift: 0.15 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5,
        dark: dark
      };
    }

    function seed() {
      flakes = [];
      var count = Math.min(140, Math.round((W * H) / 16000));
      for (var i = 0; i < count; i++) flakes.push(spawn(true));
    }

    function tick(t) {
      ctx.clearRect(0, 0, W, H);
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.speed;
        f.phase += 0.008;
        f.x += Math.sin(f.phase) * f.drift * 0.4;
        if (f.y > H + 8 || f.x < -12 || f.x > W + 12) flakes[i] = spawn(false);
        var fl = flakes[i];
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? 'rgba(255,255,255,' + fl.alpha.toFixed(2) + ')'
          : 'rgba(100,116,139,' + (fl.alpha * 0.9).toFixed(2) + ')';
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    seed();
    window.addEventListener('resize', function () { resize(); seed(); });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) requestAnimationFrame(tick);
    });
    requestAnimationFrame(tick);
  })();

  /* ---------- New Year offer countdown (until Feb 1st 2027, 00:00 local time) ---------- */
  (function nyCountdown() {
    var els = document.querySelectorAll('[data-ny-countdown]');
    if (!els.length) return;
    var end = new Date(2027, 1, 2, 0, 0, 0);

    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
      var fr = document.documentElement.lang === 'fr';
      var diff = Math.max(0, end.getTime() - Date.now());
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var mins = Math.floor((diff % 3600000) / 60000);
      var secs = Math.floor((diff % 60000) / 1000);
      var text = fr
        ? 'Se termine dans ' + days + 'j ' + pad(hours) + 'h ' + pad(mins) + 'm ' + pad(secs) + 's'
        : 'ينتهي العرض خلال ' + days + ' يوم ' + pad(hours) + ' س ' + pad(mins) + ' د ' + pad(secs) + ' ث';
      els.forEach(function (el) { el.textContent = text; });
    }
    tick();
    setInterval(tick, 1000);
  })();


  /* ---------- New Year offer visibility (until end of 1 Feb 2027) ---------- */
  (function newYearOfferVisibility() {
    var active = Date.now() < new Date(2027, 1, 2, 0, 0, 0).getTime();
    document.querySelectorAll('[data-ny-offer]').forEach(function (el) { el.hidden = !active; });
    document.querySelectorAll('[data-ny-regular]').forEach(function (el) { el.hidden = active; });
    document.documentElement.classList.toggle('has-ny-topbar', active);
  })();

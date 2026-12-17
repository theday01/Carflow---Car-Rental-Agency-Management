/* يعرض شعارات الماركات. يقرأ القائمة التي ينشئها main.js */
(function () {
  var first = document.getElementById('brandsTrack');
  if (!first) return;
  var box = first.parentNode;
  var names = [].map.call(first.querySelectorAll('[aria-hidden="false"]'), function (c) { return c.textContent; });
  if (!names.length) return;

  function slug(n) {
    return n.normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function chip(name, copy) {
    var el = document.createElement('span'), logo = document.createElement('span'),
        img = document.createElement('img'), label = document.createElement('span');
    el.className = 'brands__chip';
    el.setAttribute('aria-hidden', copy ? 'true' : 'false');
    logo.className = 'brands__logo';
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = function () { // لا توجد صورة: نعرض الحرف الأول
      var b = document.createElement('b');
      b.textContent = name.charAt(0);
      logo.replaceChild(b, img);
    };
    img.src = 'assets/brands/' + slug(name) + '.png';
    label.textContent = name;
    logo.appendChild(img);
    el.appendChild(logo);
    el.appendChild(label);
    return el;
  }

  var ROWS = 3, per = Math.ceil(names.length / ROWS);
  box.textContent = '';
  box.classList.add('is-rows');
  var rows = [];
  for (var r = 0; r < ROWS; r++) {
    var row = document.createElement('div');
    row.className = 'brands__track';
    var part = names.slice(r * per, (r + 1) * per);
    [false, true].forEach(function (copy) {
      part.forEach(function (n) { row.appendChild(chip(n, copy)); });
    });
    row.style.animationDuration = (part.length * 128 / 40) + 's'; // سرعة ثابتة
    box.appendChild(row);
    rows.push(row);
  }

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'brands__toggle';
  box.parentNode.appendChild(btn);
  function text() {
    var fr = document.documentElement.lang === 'fr';
    var open = box.classList.contains('is-grid');
    btn.textContent = open ? (fr ? 'Réduire' : 'إخفاء القائمة')
                           : (fr ? 'Voir toutes les marques' : 'عرض كل الماركات');
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', function () {
    box.classList.toggle('is-grid');
    box.classList.toggle('is-rows');
    text();
  });
  new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  text();
})();

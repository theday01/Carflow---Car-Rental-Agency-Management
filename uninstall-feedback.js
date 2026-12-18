(function () {
  /* ===== GitHub storage. Everything stays in this GitHub repo file only. ===== */
  var CFG = {
    owner: 'theday01',
    repo: 'carflow',
    branch: 'main',
    path: 'whyuni.json',
    token: ''
  };
  /* Real token comes from local, non-published whyuni-config.local.js (install folder) or from the browser (asked once). */
  try {
    var localTok = (window.CARFLOW_WHYUNI_TOKEN || '').trim();
    if (localTok) CFG.token = localTok;
  } catch (e) {}
  var API = 'https://api.github.com/repos/' + CFG.owner + '/' + CFG.repo + '/contents/' + CFG.path;
  var TOKEN_KEY = 'carflow_whyuni_token';

  var params = new URLSearchParams(location.search);
  var isStandalone = document.documentElement.getAttribute('data-uf-standalone') === '1';
  var isView = params.get('whyuni') === '1' || location.hash === '#whyuni';
  var isForm = params.get('uninstall') === '1' || location.hash === '#uninstall';
  if (!isView && !isForm) {
    if (!isStandalone) return;
    isForm = true;
  }

  var TXT = {
    ar: {
      dir: 'rtl',
      title: 'قبل أن ترحل…',
      sub: 'نأسف لرؤيتك تغادر CarFlow. اختر سبب إلغاء التثبيت، فملاحظتك تساعدنا على تحسين البرنامج.',
      close: 'إغلاق',
      note: 'اكتب تفاصيل إضافية (اختياري)…',
      send: 'إرسال الملاحظة',
      sending: 'جارٍ الحفظ…',
      cancel: 'لاحقاً',
      hint: 'اختر سبباً واحداً على الأقل.',
      saveErr: 'تعذّر الحفظ. تحقّق من الاتصال ثم حاول مرة أخرى.',
      noToken: 'الحفظ غير مُفعَّل بعد. أضف مفتاح GitHub في الصفحة.',
      tokenAsk: 'أدخل مفتاح GitHub مرة واحدة ليُحفظ في هذا المتصفح ثم يُرسل الرد.',
      doneTitle: 'شكراً لملاحظتك',
      doneSub: 'شكراً، وصلتنا ملاحظتك وسيطّلع عليها المطوّر. نتمنّى أن نراك مرة أخرى.',
      closedMsg: 'أُغلقت الصفحة. يمكنك إغلاق هذا التبويب الآن.',
      reopen: 'العودة إلى الصفحة',
      vTitle: 'ردود إلغاء التثبيت',
      vSub: 'الردود المحفوظة.',
      vEmpty: 'لا توجد ردود بعد.',
      vLoading: 'جارٍ التحميل…',
      vRefresh: 'تحديث',
      vBack: 'رجوع',
      vCount: (n) => n + ' رد',
      vNeedToken: 'المستودع خاص. أدخل مفتاح GitHub للقراءة.',
      vTokenPh: 'مفتاح GitHub (github_pat_…)',
      vTokenSave: 'حفظ المفتاح',
      vErr: 'تعذّر تحميل الردود. تحقّق من المفتاح والاتصال.',
      vNoNote: 'بدون ملاحظة',
      vVer: 'الإصدار',
      vLangAr: 'عربية',
      vLangFr: 'فرنسية',
      reasons: [
        ['السعر مرتفع'],
        ['البرنامج لا يلبي احتياجاتي'],
        ['واجهت مشكلة تقنية'],
        ['البرنامج بطيء'],
        ['البرنامج صعب الاستخدام'],
        ['انتقلت إلى برنامج آخر'],
        ['مشكلة في الترخيص أو التفعيل'],
        ['لم أتلقَّ دعماً فنياً كافياً'],
        ['كنت أجرّب النسخة المجانية فقط'],
        ['لم أعد أحتاج البرنامج'],
        ['سبب آخر']
      ]
    },
    fr: {
      dir: 'ltr',
      title: 'Avant de partir…',
      sub: 'Nous sommes désolés de vous voir quitter CarFlow. Choisissez la raison de la désinstallation : votre avis nous aide à améliorer le logiciel.',
      close: 'Fermer',
      note: 'Ajoutez des détails (facultatif)…',
      send: 'Envoyer',
      sending: 'Enregistrement…',
      cancel: 'Plus tard',
      hint: 'Choisissez au moins une raison.',
      saveErr: 'Échec de l’enregistrement. Vérifiez la connexion et réessayez.',
      noToken: 'L’enregistrement n’est pas encore activé. Ajoutez la clé GitHub dans la page.',
      tokenAsk: 'Entrez la clé GitHub une seule fois : elle sera enregistrée dans ce navigateur, puis l’avis sera envoyé.',
      doneTitle: 'Merci pour votre avis',
      doneSub: 'Merci, votre avis nous est bien parvenu et sera transmis au développeur. À bientôt.',
      closedMsg: 'La page est fermée. Vous pouvez fermer cet onglet.',
      reopen: 'Rouvrir la page',
      vTitle: 'Réponses de désinstallation',
      vSub: 'Les réponses enregistrées.',
      vEmpty: 'Aucune réponse pour le moment.',
      vLoading: 'Chargement…',
      vRefresh: 'Actualiser',
      vBack: 'Retour',
      vCount: (n) => n + (n === 1 ? ' réponse' : ' réponses'),
      vNeedToken: 'Le dépôt est privé. Entrez la clé GitHub pour lire.',
      vTokenPh: 'Clé GitHub (github_pat_…)',
      vTokenSave: 'Enregistrer la clé',
      vErr: 'Impossible de charger les réponses. Vérifiez la clé et la connexion.',
      vNoNote: 'Sans remarque',
      vVer: 'Version',
      vLangAr: 'Arabe',
      vLangFr: 'Français',
      reasons: [
        ['Le prix est trop élevé'],
        ['Le logiciel ne répond pas à mes besoins'],
        ['J’ai rencontré un problème technique'],
        ['Le logiciel est lent'],
        ['Il est difficile à utiliser'],
        ['Je suis passé à un autre logiciel'],
        ['Problème de licence ou d’activation'],
        ['Le support ne m’a pas assez aidé'],
        ['Je testais seulement la version gratuite'],
        ['Je n’en ai plus besoin'],
        ['Autre raison']
      ]
    }
  };

  var lang = params.get('lang') === 'fr' ? 'fr' : 'ar';
  var t = TXT[lang];

  /* ---------- helpers ---------- */
  function b64Encode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64Decode(b64) {
    var bin = atob(String(b64 || '').replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function headers(token, json) {
    var h = { 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (token) h['Authorization'] = 'Bearer ' + token;
    if (json) h['Content-Type'] = 'application/json';
    return h;
  }
  function storedToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function saveStoredToken(tok) {
    try { localStorage.setItem(TOKEN_KEY, tok); } catch (e) {}
  }

  /* ================= UNINSTALL FORM ================= */
  function initForm() {
    var overlay = document.getElementById('ufOverlay');
    var optsBox = document.getElementById('ufOpts');
    var note = document.getElementById('ufNote');
    var hint = document.getElementById('ufHint');
    var sendBtn = document.getElementById('ufSend');
    var tokenBox = document.getElementById('ufTokenBox');
    var tokenInput = document.getElementById('ufToken');
    var tokenSaveBtn = document.getElementById('ufTokenSave');
    var selected = [];
    var selectedIdx = [];

    overlay.dir = t.dir;
    overlay.lang = lang;
    document.getElementById('ufClose').setAttribute('aria-label', t.close);
    document.getElementById('ufTitle').textContent = t.title;
    document.getElementById('ufSub').textContent = t.sub;
    note.placeholder = t.note;
    sendBtn.textContent = t.send;
    document.getElementById('ufCancel').textContent = t.cancel;
    if (tokenBox) {
      tokenInput.placeholder = t.vTokenPh;
      tokenSaveBtn.textContent = t.vTokenSave;
    }
    document.getElementById('ufDoneTitle').textContent = t.doneTitle;
    document.getElementById('ufDoneSub').textContent = t.doneSub;
    t.reasons.forEach(function (r, i) {
      var label = document.createElement('label');
      label.className = 'uf__opt' + (i === t.reasons.length - 1 ? ' uf__opt--wide' : '');
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'ufReason';
      input.value = String(i);
      var dot = document.createElement('span');
      dot.className = 'uf__dot';
      dot.setAttribute('aria-hidden', 'true');
      var txt = document.createElement('span');
      txt.className = 'uf__opt-text';
      txt.textContent = r[0];
      label.appendChild(input);
      label.appendChild(dot);
      label.appendChild(txt);
      input.addEventListener('change', function () {
        var pos = selectedIdx.indexOf(i);
        if (input.checked) {
          if (pos === -1) { selectedIdx.push(i); selected.push(r[0]); }
        } else {
          if (pos !== -1) { selectedIdx.splice(pos, 1); selected.splice(pos, 1); }
        }
        hint.textContent = '';
        label.classList.toggle('is-selected', input.checked);
      });
      optsBox.appendChild(label);
    });

    function closePage() {
      window.close();
      setTimeout(function () {
        overlay.hidden = true;
        document.body.style.overflow = '';
        if (isStandalone) showClosed();
      }, 150);
    }
    function showClosed() {
      var box = document.getElementById('ufClosed');
      if (!box) return;
      document.getElementById('ufClosedMsg').textContent = t.closedMsg;
      document.getElementById('ufClosedBack').textContent = t.reopen;
      box.hidden = false;
      document.getElementById('ufClosedBack').onclick = function () {
        box.hidden = true;
        overlay.hidden = false;
        document.body.style.overflow = 'hidden';
      };
    }
    document.getElementById('ufClose').addEventListener('click', closePage);
    document.getElementById('ufCancel').addEventListener('click', closePage);

    /* Read whyuni.json, add the new record, write it back to GitHub. */
    function saveRecord(rec, tok) {
      var token = tok || CFG.token || storedToken();
      function attempt(n) {
        return fetch(API + '?ref=' + encodeURIComponent(CFG.branch) + '&_=' + Date.now(), {
          headers: headers(token, false), cache: 'no-store'
        }).then(function (res) {
          if (res.status === 404) return { list: [], sha: null };
          if (!res.ok) throw new Error('http ' + res.status);
          return res.json().then(function (file) {
            var list = [];
            try {
              list = JSON.parse(b64Decode(file.content));
              if (!Array.isArray(list)) list = [];
            } catch (e) { list = []; }
            return { list: list, sha: file.sha };
          });
        }).then(function (state) {
          state.list.push(rec);
          var body = {
            message: 'whyuni: new uninstall feedback',
            content: b64Encode(JSON.stringify(state.list, null, 2)),
            branch: CFG.branch
          };
          if (state.sha) body.sha = state.sha;
          return fetch(API, { method: 'PUT', headers: headers(token, true), body: JSON.stringify(body) });
        }).then(function (res) {
          if (res.status === 409 && n < 3) return attempt(n + 1);
          if (!res.ok) throw new Error('http ' + res.status);
          return true;
        });
      }
      return attempt(0);
    }

    function submitFeedback() {
      if (!selected.length) {
        hint.textContent = t.hint;
        optsBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      var token = CFG.token || storedToken();
      if (!token) {
        tokenBox.hidden = false;
        hint.textContent = t.tokenAsk;
        tokenInput.focus();
        return;
      }
      tokenBox.hidden = true;
      var reasons = selected.slice();
      var idxs = selectedIdx.slice();
      var rec = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        at: new Date().toISOString(),
        lang: lang,
        ver: params.get('ver') || '',
        idx: idxs.length === 1 ? idxs[0] : idxs,
        reason: reasons.length === 1 ? reasons[0] : reasons,
        note: note.value.trim()
      };
      sendBtn.disabled = true;
      sendBtn.textContent = t.sending;
      hint.textContent = '';
      saveRecord(rec, token).then(function () {
        document.getElementById('ufForm').hidden = true;
        document.getElementById('ufDone').hidden = false;
      }).catch(function () {
        sendBtn.disabled = false;
        sendBtn.textContent = t.send;
        hint.textContent = t.saveErr;
      });
    }

    if (tokenSaveBtn) {
      tokenSaveBtn.addEventListener('click', function () {
        var val = tokenInput.value.trim();
        if (!val) return;
        saveStoredToken(val);
        tokenInput.value = '';
        tokenBox.hidden = true;
        if (selected.length) submitFeedback();
        else hint.textContent = t.hint;
      });
    }

    sendBtn.addEventListener('click', submitFeedback);

    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  /* ================= VIEWER ================= */
  function initViewer() {
    var overlay = document.getElementById('uwOverlay');
    var stats = document.getElementById('uwStats');
    var listBox = document.getElementById('uwList');
    var hint = document.getElementById('uwHint');
    var tokenBox = document.getElementById('uwTokenBox');
    var tokenInput = document.getElementById('uwToken');
    var refreshBtn = document.getElementById('uwRefresh');
    var backBtn = document.getElementById('uwBack');

    overlay.dir = t.dir;
    overlay.lang = lang;
    document.getElementById('uwClose').setAttribute('aria-label', t.close);
    document.getElementById('uwTitle').textContent = t.vTitle;
    document.getElementById('uwSub').textContent = t.vSub;
    refreshBtn.textContent = t.vRefresh;
    backBtn.textContent = t.vBack;
    document.getElementById('uwTokenSave').textContent = t.vTokenSave;
    tokenInput.placeholder = t.vTokenPh;
    document.getElementById('uwClose').addEventListener('click', closeViewer);
    backBtn.addEventListener('click', closeViewer);

    function closeViewer() {
      overlay.hidden = true;
      document.body.style.overflow = '';
      if (isStandalone) {
        var form = document.getElementById('ufOverlay');
        if (form) {
          form.hidden = false;
          document.body.style.overflow = 'hidden';
        }
      }
    }

    function fmtDate(iso) {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso || '');
      try {
        return d.toLocaleString(lang === 'fr' ? 'fr-FR' : 'ar-MA', {
          year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
      } catch (e) { return d.toISOString(); }
    }

    function render(records) {
      var list = records.slice().sort(function (a, b) {
        return String(b.at || '').localeCompare(String(a.at || ''));
      });
      stats.textContent = '';
      listBox.textContent = '';

      if (!list.length) {
        var empty = document.createElement('p');
        empty.className = 'uw__empty';
        empty.textContent = t.vEmpty;
        listBox.appendChild(empty);
        return;
      }

      function reasonList(r) {
        if (Array.isArray(r.reason) && r.reason.length) return r.reason;
        if (r.reason) return [r.reason];
        var ids = Array.isArray(r.idx) ? r.idx : (r.idx === undefined || r.idx === null || r.idx === '' ? [] : [r.idx]);
        return ids.map(function (i) { var rr = t.reasons[parseInt(i, 10)]; return rr ? rr[0] : ''; }).filter(Boolean);
      }

      var counts = {};
      list.forEach(function (r) {
        var ids = Array.isArray(r.idx) ? r.idx : (r.idx === undefined || r.idx === null || r.idx === '' ? [] : [r.idx]);
        ids.forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
      });
      var totalChip = document.createElement('span');
      totalChip.className = 'uw__chip';
      totalChip.innerHTML = '<b>' + list.length + '</b><span>' + t.vCount('').trim() + '</span>';
      stats.appendChild(totalChip);
      Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).forEach(function (k) {
        var idx = parseInt(k, 10);
        var rr = t.reasons[idx];
        if (!rr) return;
        var chip = document.createElement('span');
        chip.className = 'uw__chip';
        chip.textContent = rr[0] + ' · ' + counts[k];
        stats.appendChild(chip);
      });

      list.forEach(function (r) {
        var item = document.createElement('div');
        item.className = 'uw__item';
        var top = document.createElement('div');
        top.className = 'uw__item-top';
        var reasons = reasonList(r);
        var reason = document.createElement('span');
        reason.className = 'uw__reason';
        reason.textContent = reasons.length ? reasons.join('، ') : '';
        top.appendChild(reason);
        var date = document.createElement('span');
        date.textContent = fmtDate(r.at);
        top.appendChild(date);
        var langTag = document.createElement('span');
        langTag.className = 'uw__tag';
        langTag.textContent = r.lang === 'fr' ? t.vLangFr : t.vLangAr;
        top.appendChild(langTag);
        if (r.ver) {
          var ver = document.createElement('span');
          ver.className = 'uw__tag';
          ver.textContent = t.vVer + ' ' + r.ver;
          top.appendChild(ver);
        }
        item.appendChild(top);
        if (r.note) {
          var noteEl = document.createElement('p');
          noteEl.className = 'uw__note';
          noteEl.textContent = r.note;
          item.appendChild(noteEl);
        } else {
          var none = document.createElement('p');
          none.className = 'uw__note';
          none.style.color = '#64748b';
          none.textContent = t.vNoNote;
          item.appendChild(none);
        }
        listBox.appendChild(item);
      });
    }

    function load() {
      var token = CFG.token || storedToken();
      hint.textContent = t.vLoading;
      listBox.textContent = '';
      stats.textContent = '';
      tokenBox.hidden = true;
      fetch(API + '?ref=' + encodeURIComponent(CFG.branch) + '&_=' + Date.now(), {
        headers: headers(token, false), cache: 'no-store'
      }).then(function (res) {
        if (res.status === 404 || res.status === 401 || res.status === 403) {
          if (res.status === 404 && !token) {
            hint.textContent = t.vNeedToken;
            tokenBox.hidden = false;
            tokenInput.focus();
            return null;
          }
          throw new Error('http ' + res.status);
        }
        if (!res.ok) throw new Error('http ' + res.status);
        return res.json();
      }).then(function (file) {
        if (!file) return;
        var data = [];
        try {
          data = JSON.parse(b64Decode(file.content));
          if (!Array.isArray(data)) data = [];
        } catch (e) { data = []; }
        hint.textContent = '';
        render(data);
      }).catch(function () {
        hint.textContent = t.vErr;
        tokenBox.hidden = !CFG.token && !storedToken() ? false : true;
      });
    }

    document.getElementById('uwTokenSave').addEventListener('click', function () {
      var val = tokenInput.value.trim();
      if (!val) return;
      saveStoredToken(val);
      tokenInput.value = '';
      load();
    });
    refreshBtn.addEventListener('click', load);

    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    load();
  }

  if (isStandalone) initForm();
  if (isView) initViewer();
  else if (!isStandalone) initForm();
})();

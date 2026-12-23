(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* Menü */
  var nav = $('#nav'), mb = $('.menu-btn');
  function menu(open) { nav.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); mb.textContent = open ? 'Schließen' : 'Menü'; }
  mb.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); mb.focus(); } });
  if ('IntersectionObserver' in window) {
    var links = $$('a', nav), io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    $$('main > section[id]').forEach(function (s) { io.observe(s); });
  }

  /* Dialoge und vergrößerte Ansicht */
  if (typeof HTMLDialogElement === 'function') {
    $$('[data-dialog]').forEach(function (b) {
      b.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); var d = document.getElementById(b.getAttribute('data-dialog')); d.showModal(); d.scrollTop = 0; });
    });
    var zoom = $('#zoom'), zi = $('img', zoom);
    $$('[data-zoom]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        var t = $('img', a);
        zi.classList.toggle('tall', +t.getAttribute('width') < 1000);
        zi.alt = a.getAttribute('data-alt') || ''; zi.src = a.href;
        zoom.showModal(); $('.zoom-in', zoom).scrollTop = 0;
      });
    });
    zi.addEventListener('click', function () { zoom.close(); });
    $$('dialog').forEach(function (d) {
      $('.close', d).addEventListener('click', function () { d.close(); });
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      new MutationObserver(function () { document.documentElement.style.overflow = $$('dialog').some(function (x) { return x.open; }) ? 'hidden' : ''; }).observe(d, { attributes: true, attributeFilter: ['open'] });
    });
  }

  /* Erfundener Katalog für beide Beispiele. e = Verkaufseinheit */
  var K = [
    ['0004 711.230', 'Ölfilter OF 230', 'Filter', 'Traktor', 24, 'Stück'],
    ['0004 711.510', 'Kraftstofffilter KF 510', 'Filter', 'Traktor', 0, 'Stück'],
    ['LF 88-310', 'Luftfilter, Hauptelement', 'Filter', 'Mähdrescher', 7, 'Stück'],
    ['RB 208-114', 'Rillenkugellager 40 x 80', 'Lager', 'Mähdrescher', 36, 'Stück'],
    ['RB 208-220', 'Kegelrollenlager 50 x 90', 'Lager', 'Presse', 5, 'Stück'],
    ['LG 501.77', 'Lagergehäuse mit Flansch', 'Lager', 'Presse', 0, 'Stück'],
    ['BX 5512', 'Keilriemen BX 1400', 'Antrieb', 'Mähdrescher', 18, 'Stück'],
    ['BX 5530', 'Keilriemen BX 1630', 'Antrieb', 'Mähwerk', 9, 'Stück'],
    ['KR 16-24', 'Kettenrad, 24 Zähne', 'Antrieb', 'Presse', 3, 'Stück'],
    ['DX 900-100', 'Dichtungssatz Zylinderkopf', 'Dichtung', 'Traktor', 4, 'Satz'],
    ['DR 40.62', 'Wellendichtring 40 x 62', 'Dichtung', 'Mähwerk', 52, 'Stück'],
    ['HY 120-45', 'Hydraulikschlauch DN 12', 'Hydraulik', 'Traktor', 80, 'Meter'],
    ['MK 77 402', 'Mähklinge, rechts', 'Verschleiß', 'Mähwerk', 0, 'Stück'],
    ['ZF 3.120', 'Federzinke, verstärkt', 'Verschleiß', 'Schwader', 140, 'Stück']
  ].map(function (r) { return { nr: r[0], name: r[1], cat: r[2], ma: r[3], st: r[4], e: r[5], key: norm(r[0]).key }; });

  function norm(raw) {
    var c = raw.toUpperCase().replace(/[^0-9A-ZÄÖÜ]+/g, ''), z = c.replace(/^0+(?=.)/, '');
    return { compact: c, noZero: z, key: z };
  }

  /* Beispiel 1 */
  var pn = $('#pn'), cat = $('#f-cat'), ma = $('#f-ma'), st = $('#f-st'), hits = $('#hits'), count = $('#count');
  function fill(sel, f) { K.map(function (k) { return k[f]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().forEach(function (v) { sel.appendChild(el('option', '', v)); }); }
  fill(cat, 'cat'); fill(ma, 'ma');
  function search() {
    var n = norm(pn.value);
    $('#n0').textContent = pn.value.trim() || 'leer';
    $('#n1').textContent = n.compact || 'leer';
    $('#n2').textContent = n.compact === n.noZero ? 'keine vorhanden' : n.noZero;
    $('#n3').textContent = n.key || 'leer';
    var r = K.filter(function (k) { return k.key.indexOf(n.key) > -1 && (!cat.value || k.cat === cat.value) && (!ma.value || k.ma === ma.value) && (!st.checked || k.st > 0); });
    hits.textContent = '';
    count.textContent = r.length ? (r.length === 1 ? 'Ein Treffer' : r.length + ' Treffer') + ' von ' + K.length + ' Artikeln' : 'Kein Treffer. Prüfen Sie die Nummer oder setzen Sie die Filter zurück.';
    r.forEach(function (k) {
      var li = el('li'), b = el('b');
      if (n.key && k.key === n.key) b.appendChild(el('mark', '', k.nr)); else b.textContent = k.nr;
      li.appendChild(b); li.appendChild(el('span', 't', k.name + ', für ' + k.ma));
      li.appendChild(el('span', 'st' + (k.st ? ' in' : ''), k.st ? k.st + ' auf Lager' : 'Nicht auf Lager'));
      hits.appendChild(li);
    });
    var rest = K.filter(function (k) { return r.indexOf(k) < 0; }).slice(0, Math.max(0, 5 - r.length)), box = $('#others');
    box.textContent = ''; $('#try').hidden = !rest.length;
    rest.forEach(function (k) {
      var li = el('li'), b = el('button'); b.type = 'button';
      b.appendChild(el('b', '', k.nr)); b.appendChild(el('span', '', k.name));
      b.addEventListener('click', function () { cat.value = ''; ma.value = ''; st.checked = false; pn.value = k.nr; search(); pn.focus({ preventScroll: true }); });
      li.appendChild(b); box.appendChild(li);
    });
  }
  pn.addEventListener('input', search);
  [cat, ma, st].forEach(function (f) { f.addEventListener('change', search); });
  $$('[data-pn]').forEach(function (b) { b.addEventListener('click', function () { pn.value = b.getAttribute('data-pn'); search(); }); });
  $('#all').addEventListener('click', function () { pn.value = ''; cat.value = ''; ma.value = ''; st.checked = false; search(); });
  search();

  /* Beispiel 2 */
  var rq = $('#rq'), first = rq.value, rows = [];
  var U = { x: 'Stück', st: 'Stück', stk: 'Stück', 'stück': 'Stück', satz: 'Satz', m: 'Meter', meter: 'Meter', mtr: 'Meter' };
  function parse(line) {
    var q = null, u = null, m = line.match(/(^|\s)(\d{1,5}(?:,\d+)?)\s*(stück|stk|st|satz|meter|mtr|m|x)\.?(?=\s|$)/i);
    if (m) { q = m[2]; u = U[m[3].toLowerCase()]; line = line.replace(m[0], ' '); }
    var t = line.trim().split(/\s+/).filter(Boolean), best = null, i, j;
    for (i = 0; i < t.length; i++) for (j = i + 1; j <= Math.min(t.length, i + 4); j++) {
      var key = norm(t.slice(i, j).join('')).key, f = K.filter(function (k) { return k.key === key; })[0];
      if (f && (!best || key.length > best.key.length)) best = f;
    }
    var o = { raw: t.slice(0, 3).join(' '), q: q, u: u, item: best };
    if (!best) {
      var c = [], used = '';
      for (i = 0; i < t.length && !c.length; i++) for (j = Math.min(t.length, i + 3); j > i && !c.length; j--) {
        var p = norm(t.slice(i, j).join('')).key;
        if (p.length >= 4 && /\d/.test(p)) { c = K.filter(function (k) { return k.key.indexOf(p) === 0; }); used = t.slice(i, j).join(' '); }
      }
      var w = t.filter(function (x) { return /\d/.test(x) || /^[A-Z]{2,3}(-|$)/.test(x); }).slice(0, 2).join(' ');
      o.raw = c.length ? used : (w || o.raw);
      if (c.length) return done(o, 'warn', 'Mehrdeutig', 'Möglich: ' + c.map(function (k) { return k.nr; }).join(', '));
      return done(o, 'bad', 'Unbekannt', 'Nicht im Katalog, bitte klären');
    }
    if (!q) return done(o, 'warn', 'Menge fehlt', best.name);
    if (u !== best.e) return done(o, 'warn', 'Einheit prüfen', 'Angefragt in ' + u + ', verkauft als ' + best.e);
    return done(o, 'ok', 'Zugeordnet', best.name);
  }
  function done(o, c, s, h) { o.c = c; o.s = s; o.h = h; return o; }
  function check() {
    var seen = {}, out = $('#rq-out'), ok = 0;
    rows = rq.value.split('\n').filter(function (l) { return l.trim(); }).slice(0, 60).map(parse);
    rows.forEach(function (r, i) {
      if (!r.item) return;
      if (seen[r.item.key] != null) done(r, 'warn', 'Doppelt', 'Gleicher Artikel wie in Zeile ' + (seen[r.item.key] + 1)); else seen[r.item.key] = i;
    });
    out.textContent = '';
    rows.forEach(function (r) {
      if (r.c === 'ok') ok++;
      var tr = el('tr'), a = el('td'), n = el('td', 'n', r.q ? r.q + ' ' + r.u : 'offen'), z = el('td');
      a.appendChild(el('b', '', r.item ? r.item.nr : r.raw));
      z.appendChild(el('span', 's ' + r.c, r.s)); z.appendChild(el('small', '', r.h));
      tr.appendChild(a); tr.appendChild(n); tr.appendChild(z); out.appendChild(tr);
    });
    $('#rq-sum').textContent = rows.length ? ok + ' von ' + rows.length + ' Zeilen zugeordnet, ' + (rows.length - ok) + ' zu prüfen' : 'Tragen Sie mindestens eine Zeile ein.';
    $('#rq-csv').disabled = !rows.length;
  }
  rq.addEventListener('input', check);
  $('#rq-reset').addEventListener('click', function () { rq.value = first; check(); });
  $('#rq-csv').addEventListener('click', function () {
    /* Zellen, die Excel als Formel lesen könnte, werden entschärft */
    var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var csv = '\ufeff' + [['Artikel', 'Bezeichnung', 'Menge', 'Einheit', 'Status', 'Hinweis']].concat(rows.map(function (r) {
      return [r.item ? r.item.nr : r.raw, r.item ? r.item.name : '', r.q, r.u, r.s, r.c === 'ok' ? '' : r.h];
    })).map(function (l) { return l.map(cell).join(';'); }).join('\r\n');
    var a = el('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'anfrage-geprueft.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  check();

  /* Adresse kopieren */
  var cp = $('#copy'), note = $('#copied');
  cp.addEventListener('click', function () {
    var t = cp.getAttribute('data-copy');
    function no() { note.textContent = 'Bitte von Hand markieren: ' + t; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { note.textContent = 'Adresse kopiert'; }, no); else no();
  });
})();

/* LongevityExplorer site menu. Vanilla, no dependencies. Config: menu.json next to this file.
   Injected as: <script src=".../menu.js" defer data-profile="preview|live" data-current="<entry id>" data-pos="bl" data-pos-sm="tl" ...>
   Optional data-*: data-slot="<css selector>" (mount the button inside that element, e.g. an app header, instead of a fixed corner pill), data-config, data-base, data-show-unreleased="1|0", data-lg="1", data-x/data-y (px offsets), data-lang (force). */
(function () {
  'use strict';
  var S = document.currentScript;
  if (!S || window.__lxm) return;
  window.__lxm = 1;
  var D = document, H = D.documentElement;
  var A = function (n, d) { var v = S.getAttribute('data-' + n); return v == null || v === '' ? d : v; };
  var qv = (S.src.split('?')[1] || '');
  var cfgUrl = A('config', new URL('menu.json', S.src).href + (qv ? '?' + qv : ''));  // same ?v=<hash> as menu.js, so a config change busts caches too

  function lang() {
    var f = A('lang', ''), l = f || H.getAttribute('data-lang') || H.getAttribute('lang') || 'en';
    return /^es/i.test(l) ? 'es' : 'en';
  }
  function tr(o) { return (o && (o[lang()] || o.en)) || ''; }
  function el(t, c, a) { var e = D.createElement(t); if (c) e.className = c; for (var k in a || {}) e.setAttribute(k, a[k]); return e; }
  var NS = 'http://www.w3.org/2000/svg';
  function svg(d) { var s = D.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); var p = D.createElementNS(NS, 'path'); p.setAttribute('d', d); s.appendChild(p); return s; }
  function norm(p) { return p.replace(/index\.html$/, '').replace(/\/+$/, '') + '/'; }

  function build(cfg) {
    var profile = A('profile', 'live'), P = cfg.profiles[profile] || cfg.profiles.live;
    var sw = A('show-unreleased', ''), showUn = sw !== '' ? sw === '1' : (profile === 'live' ? !!cfg.live_show_unreleased : !!P.show_unreleased);
    var base = A('base', P.base);
    var here = norm(location.pathname), curId = A('current', '');
    var items = [];
    cfg.entries.forEach(function (e) {
      if (!e.released && !showUn) return;
      var href = profile === 'preview' ? base + e.preview : e.live;
      items.push({ e: e, href: href });
      if (!curId && norm(href) === here) curId = e.id;
    });

    var root = el('div', 'lxm', { id: 'lxm-root' });
    var btn = el('button', 'lxm-btn', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'lxm-panel', 'aria-haspopup': 'dialog' });
    btn.appendChild(svg('M4 7h16M4 12h16M4 17h16'));
    var lbl = el('span', 'lxm-lbl'); btn.appendChild(lbl);
    var scrim = el('div', 'lxm-scrim');
    var panel = el('div', 'lxm-panel', { id: 'lxm-panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lxm-title' });
    var head = el('div', 'lxm-head'), title = el('span', 'lxm-title', { id: 'lxm-title' });
    var x = el('button', 'lxm-x', { type: 'button' }); x.appendChild(svg('M6 6l12 12M18 6L6 18'));
    head.appendChild(title); head.appendChild(x);
    var nav = el('nav'), ul = el('ul', 'lxm-list'); nav.appendChild(ul);
    var foot = el('p', 'lxm-foot'); foot.textContent = 'LongevityExplorer';
    panel.appendChild(head); panel.appendChild(nav); panel.appendChild(foot);
    var slotSel = A('slot', ''), slot = slotSel ? D.querySelector(slotSel) : null, host = null;
    if (slot) { host = el('span', 'lxm', { id: 'lxm-btnhost' }); host.appendChild(btn); } else root.appendChild(btn);
    root.appendChild(scrim); root.appendChild(panel);

    items.forEach(function (it, i) {
      var li = el('li'), a = el('a', 'lxm-a', { href: it.href, 'data-lxm-id': it.e.id });
      if (it.e.external) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); a.setAttribute('data-lxm-ext', '1'); }
      var n = el('span', 'lxm-n'); n.textContent = i + 1;
      var t = el('span', 'lxm-t'), tag = null;
      a.appendChild(n); a.appendChild(t);
      if (!it.e.released) { tag = el('span', 'lxm-tag'); a.appendChild(tag); }
      if (it.e.id === curId) a.setAttribute('aria-current', 'page');
      li.appendChild(a); ul.appendChild(li); it.a = a; it.t = t; it.tag = tag;
    });

    function paint() {
      var l = lang();
      root.setAttribute('lang', l); if (host) host.setAttribute('lang', l);
      lbl.textContent = tr(cfg.title); title.textContent = tr(cfg.title); btn.setAttribute('aria-label', tr(cfg.title));
      x.setAttribute('aria-label', tr(cfg.close)); nav.setAttribute('aria-label', tr(cfg.title));
      items.forEach(function (it) {
        it.t.textContent = tr(it.e.label);
        it.t.setAttribute('lang', it.e.id === 'concierge-bot' ? 'en' : l);
        if (it.tag) it.tag.textContent = tr(cfg.preview_tag);
        it.a.setAttribute('title', it.a.getAttribute('aria-current') ? tr(cfg.current) : '');
        if (!it.a.getAttribute('aria-current')) it.a.removeAttribute('title');
      });
    }

    var posLg = A('pos', 'bl'), posSm = A('pos-sm', posLg), mq = window.matchMedia ? matchMedia('(max-width:600px)') : null;
    function place() {
      var p = mq && mq.matches ? posSm : posLg;
      root.setAttribute('data-pos', p); root.setAttribute('data-side', /l$/.test(p) ? 'l' : 'r');
      root.style.setProperty('--lxm-x', A('x', '0') + 'px'); root.style.setProperty('--lxm-y', A('y', '0') + 'px');
    }
    var kiosk = A('lg', '') === '1' || /Tesla|QtCarBrowser/i.test(navigator.userAgent) || /^tesla/.test(H.getAttribute('data-layout') || '') || /[?&]kiosk=1/.test(location.search);
    if (kiosk) { root.className += ' lxm-lg'; if (host) host.className += ' lxm-lg'; }
    place(); paint();
    if (mq) (mq.addEventListener ? mq.addEventListener('change', place) : mq.addListener(place));
    new MutationObserver(paint).observe(H, { attributes: true, attributeFilter: ['lang', 'data-lang'] });

    var opener = null;
    function open() {
      opener = D.activeElement; root.className += ' lxm-open'; btn.setAttribute('aria-expanded', 'true');
      var cur = ul.querySelector('[aria-current]') || ul.querySelector('a'); setTimeout(function () { (cur || x).focus(); }, 30);
    }
    function close(ret) {
      root.className = root.className.replace(/\s*lxm-open/, ''); btn.setAttribute('aria-expanded', 'false');
      if (ret !== false) btn.focus();
    }
    function isOpen() { return /lxm-open/.test(root.className); }
    btn.addEventListener('click', function () { isOpen() ? close() : open(); });
    x.addEventListener('click', function () { close(); });
    scrim.addEventListener('click', function () { close(); });
    D.addEventListener('keydown', function (ev) {
      if (!isOpen()) return;
      if (ev.key === 'Escape' || ev.key === 'Esc') { ev.preventDefault(); ev.stopPropagation(); close(); return; }
      if (ev.key !== 'Tab') return;
      var f = [x].concat([].slice.call(ul.querySelectorAll('a'))), i = f.indexOf(D.activeElement);
      if (i < 0) { ev.preventDefault(); f[0].focus(); }
      else if (ev.shiftKey && i === 0) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
    }, true);
    if (host) slot.appendChild(host);
    D.body.appendChild(root);
  }

  fetch(cfgUrl, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (c) { if (D.body) build(c); else D.addEventListener('DOMContentLoaded', function () { build(c); }); })
    .catch(function (e) { if (window.console) console.warn('[lxm] menu config failed', e); });
})();

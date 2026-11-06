// Mobile nav
var t = document.querySelector('.nav-toggle'), n = document.getElementById('nav');
if (t) t.addEventListener('click', function () {
  var open = n.classList.toggle('open');
  t.setAttribute('aria-expanded', open);
});

// Footer year
var y = document.getElementById('yr');
if (y) y.textContent = new Date().getFullYear();

// Joy Calendar filter
document.querySelectorAll('.cal-filter button').forEach(function (b) {
  b.addEventListener('click', function () {
    document.querySelectorAll('.cal-filter button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    var f = b.dataset.filter;
    document.querySelectorAll('.month li').forEach(function (li) {
      li.style.display = (f === 'all' || li.dataset.kind === f) ? '' : 'none';
    });
  });
});

// Contact form: sends to contact.php (emails edward@joystories.co on Hostinger).
// If that isn't available, falls back to opening the visitor's email app.
var form = document.getElementById('contact-form');
if (form) form.addEventListener('submit', function (e) {
  e.preventDefault();
  var d = new FormData(form), btn = form.querySelector('button[type=submit]'), status = document.getElementById('form-status');
  function mailto() {
    var body = ['Name: ' + d.get('name'), 'Email: ' + d.get('email'), 'Company: ' + d.get('company'),
      'Team size: ' + d.get('size'), 'Interested in: ' + d.get('interest'), '', d.get('message')].join('\n');
    location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent('Enquiry from ' + d.get('company')) +
      '&body=' + encodeURIComponent(body);
  }
  btn.disabled = true; btn.textContent = 'Sending...';
  fetch('contact.php', { method: 'POST', body: d })
    .then(function (r) { return r.ok ? r.json() : { ok: false }; })
    .then(function (res) {
      if (!res.ok) throw new Error('send failed');
      form.reset();
      status.hidden = false;
      status.textContent = 'Thank you. Your message is with Edward, and we\'ll come back within one working day.';
      btn.textContent = 'Sent';
    })
    .catch(function () { btn.disabled = false; btn.textContent = 'Send'; mailto(); });
});

var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var COLORS = ['#ffd400', '#ff7a00', '#ff3d7f', '#2f6bff', '#00c48c'];

// Rotating hero word
document.querySelectorAll('.rotator').forEach(function (el) {
  if (reduce) return;
  var words = el.dataset.words.split(','), i = 0;
  setInterval(function () {
    el.classList.add('out');
    setTimeout(function () { i = (i + 1) % words.length; el.textContent = words[i]; el.classList.remove('out'); }, 350);
  }, 2400);
});

// Reveal on scroll
var revealEls = document.querySelectorAll('main h2, main .lead, .grid, .split > *, .journey, .media, .cal, .logos, .ticks, .lo-board, .mm-board');
if ('IntersectionObserver' in window && !reduce) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  revealEls.forEach(function (el) {
    if (el.closest('.hero')) return;
    if (!el.classList.contains('journey')) el.classList.add('reveal');
    io.observe(el);
  });
} else {
  document.querySelectorAll('.journey').forEach(function (j) { j.classList.add('in'); });
}

// Colour burst wherever you click: we stay black & white, you bring the colour.
// Around Diwali (to 15 Nov) the burst becomes a little cracker: a flash, gold sparks, a crackle.
var DIWALI = Date.now() < new Date(2026, 10, 16).getTime();
function bit(cls, x, y, bg, dx, dy, extra) {
  var d = document.createElement('span');
  d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.background = bg;
  d.style.setProperty('--x', dx + 'px'); d.style.setProperty('--y', dy + 'px');
  if (extra) extra(d);
  document.body.appendChild(d);
  setTimeout(d.remove.bind(d), 1300);
}
if (!reduce) document.addEventListener('pointerdown', function (e) {
  var x = e.clientX, y = e.clientY, k, a, r;
  if (!DIWALI) {
    for (k = 0; k < 10; k++) {
      a = Math.random() * Math.PI * 2; r = 30 + Math.random() * 50;
      bit('burst', x - 5, y - 5, COLORS[k % COLORS.length], Math.cos(a) * r, Math.sin(a) * r);
    }
    return;
  }
  var GOLD = ['#ffd400', '#ffb000', '#ff7a00', '#ffd400', '#ff3d7f'];
  bit('flash', x - 14, y - 14, '#ffd400', 0, 0);
  for (k = 0; k < 14; k++) {
    a = k / 14 * Math.PI * 2 + Math.random() * 0.3; r = 45 + Math.random() * 40;
    bit('spark', x - 1, y - 6, GOLD[k % GOLD.length], Math.cos(a) * r, Math.sin(a) * r + 12, function (d) {
      d.style.setProperty('--r', (a * 180 / Math.PI + 90) + 'deg');
    });
  }
  for (k = 0; k < 6; k++) {
    a = Math.random() * Math.PI * 2; r = 50 + Math.random() * 40;
    bit('crackle', x + Math.cos(a) * r - 2, y + Math.sin(a) * r - 2, COLORS[k % COLORS.length], 0, 0, function (d) {
      d.style.animationDelay = (380 + Math.random() * 300) + 'ms';
    });
  }
});

// Case study film
var film = document.getElementById('film');
document.querySelectorAll('[data-film]').forEach(function (b) {
  b.addEventListener('click', function () {
    var v = film.querySelector('video');
    if (v.getAttribute('src') !== b.dataset.film) v.src = b.dataset.film;
    film.showModal(); v.play();
  });
});
if (film) {
  var stop = function () { film.querySelector('video').pause(); };
  film.querySelector('.film-close').addEventListener('click', function () { film.close(); });
  film.addEventListener('close', stop);
  film.addEventListener('click', function (e) { if (e.target === film) film.close(); });
}

// Highlight loops that only play while on screen
document.querySelectorAll('video.inview').forEach(function (v) {
  if (!('IntersectionObserver' in window) || reduce) return;
  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
  }, { threshold: 0.25 }).observe(v);
});

// Friendly offline page for returning visitors (see sw.js)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
}

// Team cursor: a squad of colour dots follows your pointer (I), falls in line
// behind you as you move (We), and huddles round you when you stop or point at
// something worth clicking (Us). Desktop mice only; off for reduced motion.
if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) (function () {
  var squad = COLORS.map(function (c) {
    var d = document.createElement('span');
    d.className = 'squad'; d.style.background = c;
    document.body.appendChild(d);
    return { el: d, x: -99, y: -99 };
  });
  var px = -99, py = -99, lastMove = 0, hot = false, running = false, shown = false;
  var HOT = 'a, button, summary, [role=button], .lo-cell, .mm-card, .tw-tile';

  function frame(t) {
    var idle = t - lastMove > 450, huddle = idle || hot, settled = true;
    squad.forEach(function (s, i) {
      var tx, ty;
      if (huddle) {
        // Gather in a ring around the pointer, tighter on clickable things
        var a = i / squad.length * Math.PI * 2 - Math.PI / 2, r = hot ? 18 : 24;
        tx = px + Math.cos(a) * r; ty = py + Math.sin(a) * r;
      } else {
        // Follow the leader: each dot chases the one ahead of it
        var lead = i ? squad[i - 1] : { x: px, y: py };
        tx = lead.x; ty = lead.y;
      }
      var k = huddle ? 0.12 : 0.35 - i * 0.03;
      s.x += (tx - s.x) * k; s.y += (ty - s.y) * k;
      if (Math.abs(tx - s.x) + Math.abs(ty - s.y) > 0.5) settled = false;
      s.el.style.transform = 'translate(' + (s.x - 4) + 'px,' + (s.y - 4) + 'px)' + (hot ? ' scale(1.25)' : '');
    });
    // Rest once everyone is in place; the next pointer move wakes the squad
    if (!settled || !idle) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY; lastMove = performance.now();
    hot = !!(e.target.closest && e.target.closest(HOT));
    if (!shown) {
      shown = true;
      squad.forEach(function (s) { s.x = px; s.y = py; s.el.classList.add('on'); });
    }
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () {
    shown = false; squad.forEach(function (s) { s.el.classList.remove('on'); });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) lastMove = performance.now(); });
})();

// The Joy Letter: newsletter sign-up in the footer, plus a one-time invite after a
// visitor finishes a game. Sign-ups go to newsletter.php (saved, and emailed to Edward).
(function () {
  var KEY = 'joy-letter', AFTER_GAMES = 1;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function wire(form) {
    var t = form.querySelector('[name=t]');
    if (t) t.value = Math.floor(Date.now() / 1000);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]'), status = form.querySelector('.nl-status'), label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Signing up...';
      fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error('signup failed');
          set(KEY, 'subscribed');
          form.querySelector('.nl-row').hidden = true;
          status.hidden = false; status.classList.remove('err');
          status.textContent = 'You\'re in. The next Joy Letter is on its way to you.';
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = label;
          status.hidden = false; status.classList.add('err');
          status.textContent = 'That didn\'t go through. Please check your email, or write to edward@joystories.co.';
        });
    });
  }
  document.querySelectorAll('.nl-form').forEach(wire);

  // Shown once: after AFTER_GAMES finished games, unless they've signed up or said no
  var played = 0;
  document.addEventListener('joy:game-finished', function () {
    played++;
    if (played < AFTER_GAMES || get(KEY) || !window.HTMLDialogElement) return;
    set(KEY, 'shown');
    setTimeout(invite, 1800); // let them enjoy the win message first
  });

  function invite() {
    var d = document.createElement('dialog');
    d.className = 'nl-pop';
    d.setAttribute('aria-labelledby', 'nl-pop-title');
    d.innerHTML =
      '<button class="nl-close" type="button" aria-label="Close">&times;</button>' +
      '<p class="eyebrow">Nice play</p>' +
      '<h2 id="nl-pop-title">More games like this, once a month.</h2>' +
      '<p>Get the Joy Letter: fresh team games, engagement ideas and what\'s coming up on the Joy Calendar. Short, useful, and a little bit fun.</p>' +
      '<form class="nl-form" action="newsletter.php" method="post">' +
        '<label class="hp" aria-hidden="true">Website <input name="website" tabindex="-1" autocomplete="off"></label>' +
        '<input type="hidden" name="t" value=""><input type="hidden" name="source" value="play-popup">' +
        '<div class="nl-row"><label class="sr-only" for="nl-pop-email">Work email</label>' +
        '<input id="nl-pop-email" type="email" name="email" required autofocus placeholder="Your work email" autocomplete="email">' +
        '<button class="btn btn--solid" type="submit">Count me in</button></div>' +
        '<p class="nl-note">We only use your email to send the Joy Letter. No spam, and you can unsubscribe anytime.</p>' +
        '<p class="nl-status" role="status" hidden></p>' +
      '</form>' +
      '<button class="nl-skip" type="button">No thanks, back to the games</button>';
    document.body.appendChild(d);
    wire(d.querySelector('form'));
    function close() { d.close(); }
    d.querySelector('.nl-close').addEventListener('click', close);
    d.querySelector('.nl-skip').addEventListener('click', close);
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    d.addEventListener('close', function () { d.remove(); });
    d.showModal();
  }
})();

// The Joy Calendar download: an email in, the PDF out (see joy-calendar.php).
// Also switches between the sample days in the peek.
(function () {
  var tabs = document.querySelectorAll('.jc-tabs [role=tab]');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (x) {
        var on = x === tab;
        x.setAttribute('aria-selected', on);
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });

  var form = document.querySelector('.jc-form');
  if (!form) return;
  form.querySelector('[name=t]').value = Math.floor(Date.now() / 1000);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type=submit]'), status = form.querySelector('.nl-status'),
      get = form.querySelector('.jc-get'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending...';
    fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (!res.ok || !res.url) throw new Error('download failed');
        try { localStorage.setItem('joy-letter', 'subscribed'); } catch (err) {}
        form.querySelector('.nl-row').hidden = true;
        form.querySelector('.nl-note').hidden = true;
        status.hidden = false; status.classList.remove('err');
        status.textContent = res.emailed
          ? 'It\'s yours. We\'ve also emailed the link to you, so it\'s there when you need it.'
          : 'It\'s yours. Download it below.';
        get.href = res.url; get.hidden = false; get.focus();
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = label;
        status.hidden = false; status.classList.add('err');
        status.textContent = 'That didn\'t go through. Please check your email, or write to edward@joystories.co for a copy.';
      });
  });
})();

// Christmas at your office: a small card that slides in from 15 Nov to 25 Dec.
// Once per visit; closing it rests it for 5 days; tapping through retires it.
// Preview any time with ?xmas in the address.
(function () {
  var now = Date.now(), force = /[?&]xmas\b/.test(location.search);
  var on = now >= new Date(2026, 10, 15).getTime() && now < new Date(2026, 11, 26).getTime();
  if (!force && (!on || /contact\.html$/.test(location.pathname))) return;
  function get(k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
  function set(k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  var rest = +get('xmas-rest') || 0;
  if (!force && (get('xmas-seen', true) || get('xmas-done') || now < rest)) return;

  var shown = false;
  function show() {
    if (shown) return; shown = true;
    window.removeEventListener('scroll', onScroll);
    set('xmas-seen', '1', true);
    var c = document.createElement('aside');
    c.className = 'xmas'; c.setAttribute('aria-labelledby', 'xmas-title');
    c.innerHTML =
      '<span class="xmas-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
      '<button class="xmas-close" type="button" aria-label="Close">&times;</button>' +
      '<p class="eyebrow">Christmas at your office</p>' +
      '<h2 id="xmas-title">Let us be your Christmas elves.</h2>' +
      '<p>Decor, Santa, games and an MC, on your floor, online or both. You pick the date. We take care of it all.</p>' +
      '<div class="xmas-row"><a class="btn btn--solid" href="contact.html?interest=christmas">Plan our Christmas</a>' +
      '<a class="xmas-more" href="journal-christmas-at-the-office-we-take-care-of-it.html">How it works</a></div>';
    document.body.appendChild(c);
    requestAnimationFrame(function () { c.classList.add('in'); });
    c.querySelector('.xmas-close').addEventListener('click', function () {
      set('xmas-rest', String(Date.now() + 5 * 864e5));
      c.classList.remove('in'); setTimeout(c.remove.bind(c), 400);
    });
    c.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set('xmas-done', '1'); }); });
  }
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0 && scrollY / h > 0.35) show();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  setTimeout(show, force ? 600 : 9000);
})();

// Arriving from the Christmas card: start the enquiry for them
(function () {
  var f = document.getElementById('contact-form');
  if (!f || !/[?&]interest=christmas\b/.test(location.search)) return;
  var m = f.querySelector('[name=message]'), s = f.querySelector('[name=interest]');
  if (s) s.value = 'Employee engagement (year-round)';
  if (m && !m.value) m.value = 'We\'d like to plan Christmas at our office. Our date: \nRoughly how many people: \nIn person, online or both: ';
})();

// Photos stay black & white until hovered; on touch screens, a tap brings the colour in (tap again to fade it out).
document.addEventListener('click', function (e) {
  var img = e.target.closest && e.target.closest('img.photo');
  if (img && !img.closest('a')) img.classList.toggle('lit');
});

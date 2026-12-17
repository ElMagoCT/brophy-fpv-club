/* Site bar (2026-10-10): the same top bar on every page - Home / Pilot Path /
   Flight Clearance (2026-10-20: the Brophy Drone Certification and Mr.
   Burr's permission form on one page at clearance/; fly/ redirects there) /
   Resources, and the profile button top right.

   The profile is the pilot NAME, saved in localStorage under fs.pilot.v1 -
   the key Flight School has always used, so picking a name on any page is
   picking it everywhere (same origin). No password: progress only goes
   forward (Micah's call, "club, not a bank").

   A page that cares listens for `site:pilot` (detail = {name, slug} or null)
   and can open the menu with SiteNav.open(). Load it with `defer` after the
   page's own <nav class="crumbs">, which it replaces.

   2026-11-26: the names come from the club roster (roster.js, GET
   /api/roster, falling back to data.json names). You tap your name; nobody
   types a new one here any more. New pilots add themselves on /join/, which
   puts them on the sims too. fs.pilot.v1 = {name, slug} with slug = the
   roster key. config.js and roster.js are added here when a page did not
   load them itself.

   2026-12-01 (Micah): no picking a profile. The button says Sign in and opens the
   sign-in sheet (auth.js: Google, or a code at the school email); signed in, it shows
   your profile and Sign out. fs.pilot.v1 is set only by a sign-in (config.js keeps it
   in step with the token). SiteNav.open() = the sheet when signed out, the panel when
   signed in, so every page's "pick your name first" path now asks you to sign in.
   On Join, Sign in sends `site:signin` instead and the page shows its own gate. */
(function () {
  var KEY = 'fs.pilot.v1';
  var src = (document.currentScript && document.currentScript.src) || '';
  var BASE = src.replace(/site\.js(\?.*)?$/, '');
  var DATA = null, RAW = null, panelOpen = false;
  function token() { return window.FPV && FPV.auth ? FPV.auth() : null; }

  /* config.js + roster.js, for pages that only load site.js */
  function need(file, ok) {
    if (ok()) return;
    var s = document.createElement('script'); s.src = BASE + file; s.async = false;
    s.onload = function () { if (file === 'roster.js') { remerge(); if (!follow()) draw(); Roster.load(); } };
    document.head.appendChild(s);
  }
  need('config.js', function () { return !!window.FPV; });
  need('roster.js', function () { return !!window.Roster; });

  function slug(n) { return String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hm(ms) {
    var m = Math.round((ms || 0) / 60000), h = Math.floor(m / 60);
    return h ? h + 'h ' + (m % 60) + 'm' : m + 'm';
  }
  function get() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return v && v.name ? v : null; } catch (e) { return null; }
  }
  /* set('Name'), set({name, slug}) or set(null) */
  function set(who) {
    var p = null;
    if (who) {
      p = window.Roster ? Roster.canon(who) : (typeof who === 'string' ? { name: who.trim(), slug: slug(who) } : { name: who.name, slug: who.slug || slug(who.name) });
      if (p && window.Roster) try { Roster.adopt(p); } catch (e) {}
    }
    if (p && window.FPV && FPV.isShared && FPV.isShared() && FPV.auth()) p.shared = true;
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
    close();
    draw();
    document.dispatchEvent(new CustomEvent('site:pilot', { detail: p }));
  }
  /* the pilot's row in the kiosk snapshot, if the kiosk knows them */
  function row(p) {
    p = p || get();
    if (!p || !DATA || !DATA.pilots) return null;
    if (window.Roster) return Roster.row(DATA, p);
    for (var i = 0; i < DATA.pilots.length; i++) if (slug(DATA.pilots[i].name) === p.slug) return DATA.pilots[i];
    return null;
  }

  var page = /\/(pilot-path|progression|flightschool)\//.test(location.pathname) ? 'prog'
           : /\/(fly|clearance)\//.test(location.pathname) ? 'fly'
           : /\/posters\//.test(location.pathname) ? 'res'
           : /\/join\//.test(location.pathname) ? 'join' : 'home';

  var bar = document.createElement('header');
  bar.className = 'sitebar';
  bar.innerHTML =
    '<nav class="sitenav" aria-label="Site">' +
      /* look concepts (2026-12-17): the club mark; hidden unless a look is on (look.css) */
      '<a class="mark" href="' + BASE + '"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 9l14 14M23 9L9 23" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="8" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="24" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8" cy="24" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="24" cy="24" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><rect class="mk" x="12" y="12" width="8" height="8"/></svg><span>Brophy FPV</span></a>' +
      '<a href="' + BASE + '"' + (page === 'home' ? ' aria-current="page"' : '') + '>Home</a>' +
      '<a href="' + BASE + 'pilot-path/"' + (page === 'prog' ? ' aria-current="page"' : '') + '>Pilot Path</a>' +
      '<a href="' + BASE + 'clearance/"' + (page === 'fly' ? ' aria-current="page"' : '') + '>Flight Clearance</a>' +
      '<a href="' + BASE + 'posters/"' + (page === 'res' ? ' aria-current="page"' : '') + '>Resources</a>' +
      /* 2026-12-04 (Micah): "the instructor console automatically pops up for people who are signed
         into a mentor account ... a 4th tab". Shown only to a signed-in pilot with the Mentor badge
         (isMentor). Since 2026-12-06 the console needs only this Google sign-in (/api/console gives a mentor its key). */
      '<a href="' + BASE + 'admin/" id="siteConsole" hidden>Console</a>' +
    '</nav>' +
    '<div class="sitme">' +
      '<button type="button" class="mebtn" id="siteMeBtn" aria-haspopup="dialog" aria-expanded="false"></button>' +
      '<div class="mepanel" id="siteMePanel" role="dialog" aria-label="Profile" hidden></div>' +
    '</div>';

  var old = document.querySelector('nav.crumbs');
  if (old) old.parentNode.replaceChild(bar, old);
  else (document.querySelector('.wrap') || document.body).insertAdjacentElement('afterbegin', bar);

  var btn = bar.querySelector('#siteMeBtn'), panel = bar.querySelector('#siteMePanel');

  /* a mentor = the Mentor badge: in the kiosks' snapshot, or a signed decision on the API that is
     newer than the snapshot (an award since the last sync, or a revoke). Signed in only. */
  var MENTOR = { slug: null, award: null };
  function isMentor() {
    var p = get();
    if (!p || !token()) return false;
    if (MENTOR.slug !== p.slug && window.Roster && Roster.awards) {
      MENTOR.slug = p.slug; MENTOR.award = null;
      Roster.awards(p).then(function (a) {
        if (MENTOR.slug !== p.slug) return;
        var b = a && a.badges && a.badges.mentor; MENTOR.award = b ? b.status : null; draw();
      }, function () {});
    }
    if (MENTOR.award === 'revoked') return false;
    if (MENTOR.award === 'earned') return true;
    var r = row(p);
    return !!(r && r.badges && r.badges.indexOf('mentor') >= 0);
  }
  function draw() {
    var p = get(), r = row(p);
    var con = bar.querySelector('#siteConsole'); if (con) con.hidden = !isMentor();
    btn.classList.toggle('on', !!p);
    btn.innerHTML = p
      ? '<span class="av">' + esc(initials(p.name)) + '</span><span class="t"><b>My profile</b><small>' + esc(p.name) +
        (r && r.tier != null ? ' <em class="tier">Tier ' + r.tier + '</em>' : '') + '</small></span>'
      : '<span class="av none">?</span><span class="t"><b>Sign in</b></span>';
    if (panelOpen) drawPanel();
  }
  function initials(n) {
    var a = String(n).trim().split(/\s+/);
    return ((a[0] || '?').charAt(0) + (a.length > 1 ? a[a.length - 1].charAt(0) : '')).toUpperCase();
  }

  function drawPanel() {
    var p = get();
    if (!p) { close(); return; }
    var r = row(p);
    var stats = r
      ? '<div class="mstats">' +
          '<div><b>' + (r.weekMs != null ? hm(r.weekMs) : '&ndash;') + '</b><span>last 7 days</span></div>' +
          '<div><b>' + (rank(r) ? '#' + rank(r) : '&ndash;') + '</b><span>rank</span></div>' +
          '<div><b>' + countBadges(r) + '</b><span>badges</span></div>' +
        '</div>'
      : '<div class="mhint">No sim time yet. Tap your name on a sim and fly.</div>';
    panel.innerHTML =
      '<div class="mh">My profile</div>' +
      '<div class="mname">' + esc(p.name) + (r && r.tier != null ? ' <span class="mtier">Tier ' + r.tier + '</span>' : '') + '</div>' + stats +
      '<a class="mgo" href="' + BASE + 'pilot-path/">My Pilot Path &rarr;</a>' +
      /* review 2026-12-01: a tab with no token of its own shows a "Shared computer" pick
         that another tab holds; its Sign out signs that tab out too (FPV.signedOut stamps
         the sign-out, config.js in the other tab drops its token) */
      '<div class="mrow"><span class="msign">' + (token() ? 'Signed in' : 'Signed in on another tab') + '</span>' +
      '<button type="button" class="mlink" data-act="out">Sign out</button></div>';
  }
  /* rank over the last 7 days, 0 = did not fly in them */
  function rank(r) {
    if (!DATA || r.weekMs == null || !(r.weekMs > 30000)) return 0;
    return 1 + DATA.pilots.filter(function (x) { return (x.weekMs || 0) > r.weekMs; }).length;
  }
  function countBadges(r) {
    /* bonus badges and the Flight Clearance parts are never counted (2026-10-20) */
    var bonus = { editing: 1, tuning: 1, 'fleet-steward': 1, mentor: 1, 'faa-trust': 1, 'safe-flight': 1, 'pilot-agreement': 1, 'drone-portfolio': 1 };
    /* 2026-11-25: from the catalogue when the page loaded it (site.js doesn't load it itself) */
    if (window.FS && FS.BADGES && FS.counted) { bonus = {}; FS.BADGES.forEach(function (b) { if (!FS.counted(b)) bonus[b.id] = 1; }); }
    return (r.badges || []).filter(function (id) { return !bonus[id]; }).length;
  }
  function signIn() {
    close();
    /* review 2026-12-01: Join has its own Google button, and Google keeps one callback
       per page, so the sheet would take its sign-ins. On Join this goes to the page's gate. */
    if (page === 'join' && document.getElementById('gate')) { document.dispatchEvent(new CustomEvent('site:signin')); return; }
    if (window.FPV && FPV.ui) FPV.ui().then(function (A) { A.sheet({}); }, function () {});
  }
  function open() {
    if (!get()) { signIn(); return; }
    panelOpen = true; panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); drawPanel();
  }
  function close() { panelOpen = false; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }

  btn.addEventListener('click', function () { if (panelOpen) close(); else open(); });
  panel.addEventListener('click', function (e) {
    /* clicks inside the panel never reach the outside-click closer below (2026-10-10) */
    e.stopPropagation();
    var t = e.target.closest('button');
    if (!t) return;
    if (t.getAttribute('data-act') === 'out') {
      var gone = function () { FPV.signedOut(); document.dispatchEvent(new CustomEvent('auth:change', { detail: null })); };
      if (token()) { FPV.ui().then(function (A) { A.signOut(); }, gone); set(null); }
      else { set(null); if (window.FPV) gone(); }   /* the tab that holds the token follows (config.js) */
    }
  });
  document.addEventListener('click', function (e) { if (panelOpen && e.target.isConnected && !bar.querySelector('.sitme').contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panelOpen) { close(); btn.focus(); } });
  /* another tab picked a name */
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    draw();
    document.dispatchEvent(new CustomEvent('site:pilot', { detail: get() }));
  });

  function remerge() {
    if (!RAW) return;
    var d = JSON.parse(JSON.stringify(RAW));
    DATA = window.mergePilots ? window.mergePilots(d) : d;
  }
  fetch(BASE + 'data.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })
    .then(function (d) { RAW = d; remerge(); draw(); }).catch(function () {});
  /* the roster changed (fresh from the API): fold rows again, keep the
     device's name in step with the roster's spelling */
  function follow() {
    var p = get(), c = p && window.Roster && Roster.entry(p);
    if (c && (c.name !== p.name || c.slug !== p.slug)) {
      if (window.FPV && FPV.setPilot) FPV.setPilot(p, { name: c.name, slug: c.slug });   /* the token says the same (2026-12-01; only p's token) */
      set({ name: c.name, slug: c.slug }); return true;
    }
    return false;
  }
  document.addEventListener('auth:change', function () { draw(); });
  document.addEventListener('roster:change', function () {
    remerge();
    if (follow()) return;
    draw();
  });
  if (window.Roster) { follow(); Roster.load(); }

  draw();
  /* 2026-10-20: every footer links the Pilot Agreement terms and Mr. Burr's
     request form, in front of the theme switch theme.js appends */
  function footLinks() {
    var foot = document.querySelector('footer');
    if (!foot || foot.querySelector('.sitelinks')) return;
    var sp = document.createElement('span'); sp.className = 'sitelinks';
    sp.innerHTML = '<a href="' + BASE + 'clearance/">Flight Clearance</a> · <a href="' + BASE + 'clearance/terms/">Pilot Agreement terms</a> · ' +
      '<a href="https://docs.google.com/forms/d/e/1FAIpQLSeIPraaBO1fHJE6GGEvQHs63saL9bmpDYng5O5Du4kSDWkegw/viewform" target="_blank" rel="noopener">Request form (Mr. Burr) &nearr;</a> · <a href="' + BASE + 'privacy/">Privacy</a>';
    foot.appendChild(sp);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', footLinks); else footLinks();
  /* confirm() is a no-op since 2026-12-01 (nothing is picked); kept for old callers */
  window.SiteNav = { pilot: get, set: set, confirm: function () {}, signIn: signIn, open: function () { open(); if (get()) window.scrollTo({ top: 0, behavior: 'smooth' }); }, row: row, slug: slug };
})();

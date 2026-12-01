/* auth.js - pilot sign-in UI (2026-11-26). Injected by config.js (FPV.ui())
   only when GET /api/auth/config says the mode is optional or required, so a
   page with login off never loads it. Request/response shapes: the API's
   netlify/functions/auth.mjs.

   window.FPVAuth:
     google(el, cfg, onCred)  Google Identity Services button in `el` (script
                              injected here, hd from the config, no One Tap).
                              Rejects when the script cannot load (school filter).
     call(route, body)        POST /api/auth/<route> -> {status, j}
     signedIn(res, shared)    keep the token, pick that pilot, send the outbox
     signOut()                forget the token (and tell the API)
     email(el, shared, onDone) 2026-12-01: school email -> a 6-digit code -> signed in as the
                              profile that address belongs to (the API finds it)
     sheet({why, onDone})     the sign-in sheet any page can open: Google, or the email code.
                              Since 2026-12-01 the only way to be a pilot on the site (no
                              name picking, no PIN; Micah's call)
     confirm()                kept for old cached pages: always null
     say(code, j)             an answer code in plain words */
(function () {
  var F = window.FPV;
  if (!F || window.FPVAuth) return;
  var GSI = 'https://accounts.google.com/gsi/client';
  var gP = null;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function loadGoogle() {
    var G = window.google;
    if (G && G.accounts && G.accounts.id) return Promise.resolve(G.accounts.id);
    if (!gP) gP = new Promise(function (ok, no) {
      var s = document.createElement('script'), t;
      s.src = GSI; s.async = true;
      s.onload = function () { clearTimeout(t); var G = window.google; G && G.accounts && G.accounts.id ? ok(G.accounts.id) : no(new Error('blocked')); };
      s.onerror = function () { clearTimeout(t); no(new Error('blocked')); };
      t = setTimeout(function () { no(new Error('blocked')); }, 9000);
      document.head.appendChild(s);
    }).catch(function (e) { gP = null; throw e; });
    return gP;
  }
  function googleBtn(box, cfg, onCred) {
    return loadGoogle().then(function (id) {
      id.initialize({
        client_id: cfg.google.clientId, hd: cfg.google.hd,
        callback: function (r) { if (r && r.credential) onCred(r.credential); },
        auto_select: false, cancel_on_tap_outside: true, itp_support: true
      });
      box.innerHTML = '';
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      id.renderButton(box, { type: 'standard', theme: dark ? 'filled_black' : 'outline', size: 'large', shape: 'pill',
        text: 'signin_with', logo_alignment: 'center', width: Math.min(400, Math.max(220, box.clientWidth || 300)) });
    });
  }

  function call(route, body) {
    var headers = { 'Content-Type': 'application/json' }, a = F.auth();
    if (route === 'signout' && a) headers['X-Pilot-Token'] = a.token;
    return fetch(F.API + '/api/auth/' + route, { method: 'POST', headers: headers, body: JSON.stringify(body || {}), keepalive: route === 'signout' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j || {} }; }); });
  }

  var WORDS = {
    google: 'Google sign-in did not work. Try again.',
    mentor: 'Ask a mentor to link your school email.',
    'name-mismatch': 'The name has to match your school account. Or ask a mentor.',
    'login-off': 'Sign-in is off right now.',
    'no-entry': 'That pilot is not on the roster. Ask a mentor.',
    'bad-pin': 'Use your school username and a 4 to 8 digit PIN.',
    blocked: 'Google sign-in is blocked here. Ask a mentor.',
    net: "Couldn't reach the club server. Try again in a minute.",
    'no-email': 'No pilot uses that email yet. Sign in with Google to join, or ask a mentor.',
    'bad-email': 'Use your school email address.',
    'pin-off': 'Sign in with Google or get a code at your school email.',
    claimed: 'This profile is already confirmed by another account. Ask a mentor.',
    'bad-code': 'That code does not work. Check it, or send a new one.',
    locked: 'Too many tries. Send a new code.',
    'too-many': 'Too many codes for this profile today. Sign in with Google or ask a mentor.',
    'mail-failed': "The email didn't go out. Try again in a minute.",
    'email-off': 'Email codes are off right now. Sign in with Google.',
    wait: 'Wait a minute before asking for another code.'
  };
  function say(code, j) {
    if (code === 'google' && j && /school/i.test(j.error || '')) return 'Use your school Google account.';
    if (WORDS[code]) return WORDS[code];
    if (j && j.error && j.error.length < 90 && /[a-z] /.test(j.error)) return j.error;
    return WORDS.net;
  }

  function signedIn(res, shared) {
    F.setAuth(res, shared);
    var p = res.pilot;
    if (p && window.Roster) Roster.add({ slug: p.slug, name: p.name, aliases: [], at: 0 });
    if (p && window.SiteNav) SiteNav.set({ name: p.name, slug: p.slug });
    else if (p) try { localStorage.setItem('fs.pilot.v1', JSON.stringify({ name: p.name, slug: p.slug })); } catch (e) {}
    document.dispatchEvent(new CustomEvent('auth:change', { detail: F.auth() }));
    return F.flush();
  }
  function signOut() {
    if (F.auth()) call('signout', {}).catch(function () {});
    F.signedOut();
    document.dispatchEvent(new CustomEvent('auth:change', { detail: null }));
  }

  /* 2026-12-01 (Micah): sign-in is Google or a code at the school email, nothing else.
     The pilot is whoever the account belongs to: the API finds the profile from the
     address (the one a mentor stored, or the one this inbox already signs in as).
     A bare username ("jsmith27") gets the school domain. "Send again" waits out the
     minute the API asks for. */
  var DOMAIN = 'brophybroncos.org';
  function emailCode(box, shared, onDone) {
    box.innerHTML = '';
    var f = el('form', 'fa-pin fa-mail'); f.noValidate = true; f.autocomplete = 'off';
    var wa = el('label', 'fa-f'), ia = document.createElement('input');
    wa.appendChild(el('span', null, 'School email'));
    ia.id = 'faEmail'; ia.type = 'email'; ia.maxLength = 80; ia.placeholder = 'jsmith27@' + DOMAIN;
    ia.setAttribute('autocomplete', 'email'); ia.setAttribute('autocapitalize', 'none'); ia.setAttribute('spellcheck', 'false');
    wa.appendChild(ia);
    var send = el('button', 'fa-go', 'Email me a code'); send.type = 'submit';
    var sentTo = el('p', 'fa-sent'); sentTo.hidden = true;
    var wc = el('label', 'fa-f'), i = document.createElement('input');
    wc.appendChild(el('span', null, 'Code from your email'));
    /* 20, not 6 (review 2026-12-01): the browser cuts a paste to maxLength before the
       input handler keeps the digits, so ' 123456' lost its last digit */
    i.id = 'faEcode'; i.type = 'text'; i.maxLength = 20; i.placeholder = '6 digits';
    i.setAttribute('inputmode', 'numeric'); i.setAttribute('pattern', '[0-9]*'); i.setAttribute('autocomplete', 'one-time-code');
    wc.appendChild(i); wc.hidden = true;
    var go = el('button', 'fa-go', 'Sign in'); go.type = 'submit'; go.hidden = true;
    var row = el('div', 'fa-row'); row.hidden = true;
    var again = el('button', 'fa-link', 'Send again'); again.type = 'button';
    var other = el('button', 'fa-link', 'Use another email'); other.type = 'button';
    row.appendChild(again); row.appendChild(other);
    var msg = el('p', 'fa-msg'); msg.setAttribute('role', 'alert');
    [wa, send, sentTo, wc, go, row, msg].forEach(function (n) { f.appendChild(n); });
    var tick = 0, lastOk = false, addr = '', step = 'email';
    /* Only a school address (or the bare username) ever leaves this page. A browser's
       password manager can drop a saved secret into this field (seen 2026-12-01: a token
       autofilled on the live site); a value that cannot be a school address is wiped on
       sight and is never sent.
       OK mirrors the API's mailUser (review 2026-12-01): a username of 2 to 40, or a
       brophyprep.org address whose part before the @ is 1 to 29 (the API makes it
       '<that>.brophyprep', which must be a username too). */
    var OK = /^([a-z0-9][a-z0-9._-]{1,39}(@brophybroncos\.org)?|[a-z0-9][a-z0-9._-]{0,28}@brophyprep\.org)$/;
    function address() {
      var v = ia.value.trim().toLowerCase().replace(/\s+/g, '');
      if (!OK.test(v)) return '';
      if (v.indexOf('@') < 0) v += '@' + DOMAIN;
      return v;
    }
    /* wipe only what cannot be a school address on its way in (review 2026-12-01: a long
       address was wiped while it was being typed, once it passed 40 characters). A school
       address is at most 40 + '@brophybroncos.org'; ordinary typing is never wiped. */
    function scrub() {
      var v = ia.value.trim(), at = v.indexOf('@');
      if (v.length > 70 || (at < 0 && v.length > 40) || at > 40) ia.value = '';
    }
    ['input', 'change', 'focus', 'blur'].forEach(function (ev) { ia.addEventListener(ev, scrub); });
    [300, 1200, 3000].forEach(function (ms) { setTimeout(scrub, ms); });
    function cool(sec) {
      clearInterval(tick);
      var left = Math.max(1, Math.min(120, Math.round(sec) || 60));
      function show() { again.textContent = 'Send again in ' + left + ' s'; }
      again.disabled = true; show();
      tick = setInterval(function () {
        left--;
        if (left > 0 && f.isConnected) return show();
        clearInterval(tick); again.disabled = false; again.textContent = 'Send again';
      }, 1000);
    }
    function codeStep() {
      step = 'code'; wa.hidden = true; send.hidden = true;
      sentTo.hidden = false; sentTo.textContent = ''; sentTo.appendChild(document.createTextNode('Code sent to ')); sentTo.appendChild(el('b', null, addr));
      wc.hidden = false; go.hidden = false; row.hidden = false;
      setTimeout(function () { i.focus(); }, 0);
    }
    function emailStep() {
      step = 'email'; clearInterval(tick); lastOk = false;
      wa.hidden = false; send.hidden = false; sentTo.hidden = true; wc.hidden = true; go.hidden = true; row.hidden = true;
      i.value = ''; msg.className = 'fa-msg'; msg.textContent = '';
      setTimeout(function () { ia.focus(); }, 0);
    }
    function doSend() {
      if (step === 'email') {
        addr = address();
        if (!addr) { msg.className = 'fa-msg'; msg.textContent = 'Type your school email (it ends in @' + DOMAIN + ').'; ia.focus(); return; }
      }
      send.disabled = true; again.disabled = true;
      msg.className = 'fa-msg fa-busy'; msg.textContent = 'Sending…';
      call('email', { action: 'send', email: addr }).then(function (res) {
        var j = res.j; send.disabled = false; msg.className = 'fa-msg';
        if (j.ok && j.sent) { lastOk = true; codeStep(); cool(60); msg.className = 'fa-msg fa-note'; msg.textContent = 'It works for 10 minutes. Check Spam if it is not there.'; return; }
        if (j.code === 'wait') { codeStep(); cool(j.retryAfter || 60); msg.textContent = WORDS.wait + (lastOk ? ' The last code still works.' : ''); return; }
        lastOk = false; again.disabled = false;
        msg.textContent = res.status === 429 && !j.code ? 'Too many tries. Wait a few minutes.' : say(j.code, j);
      }, function () { send.disabled = false; again.disabled = false; msg.className = 'fa-msg'; msg.textContent = WORDS.net; });
    }
    again.onclick = doSend;
    other.onclick = emailStep;
    i.addEventListener('input', function () { i.value = i.value.replace(/\D/g, '').slice(0, 6); if (i.value.length === 6) f.requestSubmit ? f.requestSubmit() : null; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (step === 'email') { doSend(); return; }
      if (go.disabled) return;
      if (!/^\d{6}$/.test(i.value)) { msg.className = 'fa-msg'; msg.textContent = 'Type the 6-digit code.'; i.focus(); return; }
      go.disabled = true; msg.className = 'fa-msg fa-busy'; msg.textContent = 'Checking…';
      call('email', { action: 'verify', email: addr, code: i.value }).then(function (res) {
        var j = res.j; go.disabled = false; msg.className = 'fa-msg';
        if (j.ok && j.token) { i.value = ''; clearInterval(tick); return signedIn(j, typeof shared === 'function' ? shared() : shared).then(function () { onDone(j); }); }
        if (j.code === 'locked') i.value = '';
        msg.textContent = res.status === 429 && !j.code ? 'Too many tries. Wait a few minutes.' : say(j.code, j);
      }, function () { go.disabled = false; msg.className = 'fa-msg'; msg.textContent = WORDS.net; });
    });
    box.appendChild(f);
    return { form: f, focus: function () { ia.focus(); } };
  }

  /* the sheet: Google, or a code at the school email. A Google account with no pilot
     yet goes on to Join, which knows the roster checks and adds them as First L. */
  var cur = null;
  function sheet(opt) {
    opt = opt || {};
    if (cur) cur.close(true);
    /* a <dialog> opened with showModal(), so it sits in the top layer above a
       page sheet that is itself a modal <dialog> (Pilot Path / Clearance #dlg:
       a write from inside it can be the one that asks for sign-in) */
    var wrap = el('dialog', 'fa-sheet'); wrap.setAttribute('aria-labelledby', 'faH');
    var card = el('div', 'fa-card');
    var x = el('button', 'fa-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
    var h = el('h2', null, 'Sign in'); h.id = 'faH';
    var lede = el('p', 'fa-lede', opt.why === 'not-you' ? "That's another pilot's profile. Sign in as you." : opt.why ? "Sign in to send it. It's saved." : 'With your Brophy school account.');
    var g = el('div', 'fa-g'), or = el('div', 'fa-or', 'or'), mailBox = el('div', 'fa-mailbox'), msg = el('p', 'fa-msg'); msg.setAttribute('role', 'alert');
    var shared = el('label', 'fa-shared'), cb = document.createElement('input'); cb.type = 'checkbox';
    shared.appendChild(cb); shared.appendChild(document.createTextNode(' Shared computer'));
    shared.hidden = !(window.matchMedia && matchMedia('(pointer:fine)').matches);
    var join = el('p', 'fa-join'), ja = el('a', null, 'Join');
    ja.href = F.BASE + 'join/'; join.appendChild(document.createTextNode('New to the club? ')); join.appendChild(ja);
    or.hidden = true; mailBox.hidden = true;
    [x, h, lede, g, or, mailBox, msg, shared, join].forEach(function (n) { card.appendChild(n); });
    wrap.appendChild(card); document.body.appendChild(wrap);
    /* Escape: a modal <dialog> gets it as 'cancel' (only the top one does, so a
       card sheet under this one stays open); esc() covers the no-dialog fallback */
    wrap.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    wrap.addEventListener('close', function () { close(); });   /* closed by the browser itself (no cancel without a user gesture) */
    try { wrap.showModal(); } catch (e) { wrap.setAttribute('open', ''); }
    var done = false, shut = false;
    /* close() before remove() (review 2026-12-01): the dialog's own close steps put focus
       back where it was. The 'close' event that follows finds the sheet gone (no-op). */
    function close(quiet) {
      if (shut || !wrap.isConnected) return;
      shut = true;
      try { wrap.close(); } catch (e) {}
      wrap.remove(); cur = null; document.removeEventListener('keydown', esc);
      if (!done && !quiet) F.cancelled();
    }
    function modal() { try { return wrap.matches(':modal'); } catch (e) { return false; } }
    function esc(e) { if (e.key === 'Escape' && !modal()) close(); }
    document.addEventListener('keydown', esc);
    x.onclick = function () { close(); };
    /* the backdrop closes it only when the press started there too: a drag-select that
       ends outside the card is not a backdrop click (review 2026-12-01) */
    var downOn = null;
    wrap.addEventListener('pointerdown', function (e) { downOn = e.target; });
    wrap.addEventListener('click', function (e) { var d = downOn; downOn = null; if (e.target === wrap && d === wrap) close(); });
    cur = { close: close };
    function finish() { done = true; close(true); if (opt.onDone) try { opt.onDone(F.auth()); } catch (e) {} }
    F.authCfg().then(function (cfg) {
      if (!cfg || cfg.mode === 'off' || !(cfg.google || cfg.email)) { g.hidden = true; msg.textContent = cfg && cfg.down ? WORDS.net : WORDS['login-off']; return; }
      var mail = null;
      if (cfg.email) { mailBox.hidden = false; mail = emailCode(mailBox, function () { return cb.checked; }, finish); }
      if (!cfg.google) { g.hidden = true; if (mail) mail.focus(); return; }
      or.hidden = !cfg.email;
      g.appendChild(el('div', 'fa-wait'));
      var busy = false;
      function back(text) { busy = false; g.hidden = false; msg.className = 'fa-msg'; msg.textContent = text; }
      googleBtn(g, cfg, function (cred) {
        if (busy) return;   /* one credential at a time */
        busy = true; g.hidden = true;
        msg.className = 'fa-msg fa-busy'; msg.textContent = 'Checking…';
        call('google', { credential: cred }).then(function (res) {
          var j = res.j;
          if (j.ok && j.token) return signedIn(j, cb.checked).then(finish, finish);
          if (j.ok && j.needPilot) {
            try { sessionStorage.setItem('fpv.auth.pending', JSON.stringify({ credential: cred, suggest: j.suggest || {}, shared: cb.checked })); } catch (e) {}
            done = true; location.href = F.BASE + 'join/?g=1'; return;
          }
          back(say(j.code, j));
        }, function () { back(WORDS.net); });
      }).catch(function () {
        g.innerHTML = ''; g.hidden = true; or.hidden = true;
        msg.textContent = cfg.email ? 'Google sign-in is blocked here. Use the email code.' : WORDS.blocked;
      });
    });
    return cur;
  }

  /* 2026-12-01: nobody picks a profile, so there is nothing to confirm. Kept so an
     old cached page that still calls it gets a harmless answer. */
  function confirm() { return Promise.resolve(null); }

  /* close the open sheet, if any, without settling callers (config.js reconcile has
     already done that when another tab's sign-in dropped this tab's token, 2026-12-01) */
  function closeSheet() { if (cur) cur.close(true); }

  window.FPVAuth = { google: googleBtn, call: call, signedIn: signedIn, signOut: signOut, email: emailCode, sheet: sheet, close: closeSheet, confirm: confirm, say: say, words: WORDS };
})();

/* The sky behind every page (2026-12-17, Micah: "make the background more colourful ... match the time of day,
   except exaggerated. Lean toward sunrise, sunset, add clouds ... rain when it was raining").

   site.js adds this file. It puts one fixed layer behind the page (#fpv-sky, styled in sheet.css):
   a sky gradient for the hour on this device (sunrise and sunset colours are stretched over about five
   hours each), drifting clouds, the mountains of the home flight's last frame in four moving layers
   (media/sky-far|mid|near|fg.svg, from home/tools/make_ridges.py), rain, and a soft fog behind the page column.
   Cloud cover and rain are today's weather at Brophy from open-meteo.com (no key, nothing about the visitor
   is sent except the request itself; cached 20 minutes; if it fails the sky is simply clear).
   The light scheme gets pale colours so ink still reads on it; the dark scheme gets the deep ones.
   home/flight.js paints its own sky from FPVSky.get() so the flight can fade straight into this layer.
   Try one: add ?sky=18 or ?sky=6.5,rain or ?sky=13,,80 (hour, rain, cloud %) to any page address. */
(function () {
  if (window.FPVSky) return;
  var root = document.documentElement, el = document.createElement('div');
  el.id = 'fpv-sky'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="sky-grad"></div><div class="sky-clouds"></div><div class="sky-l" data-l="far"><i></i></div><div class="sky-l" data-l="mid"><i></i></div><div class="sky-l" data-l="near"><i></i></div><div class="sky-l" data-l="fg"><i></i></div><div class="sky-rain"></div><div class="sky-fog"></div>';
  var grad = el.firstChild, cloudBox = el.children[1], rainEl = el.querySelector('.sky-rain');
  var PAL = {
    light: { day: ['#9fcdf4', '#c9e3f7', '#eaf1ee', '#f8f0df'], dawn: ['#b3bff2', '#f2bdd3', '#fbcfa8', '#fde6bd'], set: ['#b09fe6', '#f2a3bd', '#fbb283', '#fdd9a0'], night: ['#a3afdc', '#c0c4e6', '#d9d6ea', '#ebe5ee'], grey: '#b4bcc4', glow: { dawn: '255,214,150', set: '255,170,110' } },
    dark: { day: ['#143059', '#1e4877', '#2b5d88', '#3b6f8e'], dawn: ['#1a1e49', '#5a2f6a', '#b8506a', '#e88a5a'], set: ['#191540', '#5b2a6e', '#c2476a', '#f08a4a'], night: ['#060a1a', '#0c132e', '#141e40', '#1e294e'], grey: '#2a303a', glow: { dawn: '255,170,110', set: '255,140,80' } }
  };
  var st = { hour: null, rain: 0, clouds: 0.25 }, forced = false;
  function tri(h, a, p, b) { return h <= a || h >= b ? 0 : h < p ? (h - a) / (p - a) : (b - h) / (b - p); }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function get() {
    var dark = root.getAttribute('data-theme') === 'dark', P = PAL[dark ? 'dark' : 'light'], d = new Date(), h = st.hour == null ? d.getHours() + d.getMinutes() / 60 : st.hour;
    var wd = tri(h, 4.5, 6.6, 9.5), ws = tri(h, 15, 18.2, 20.6), wday = h > 6.6 && h < 18.2 ? 1 - wd - ws : 0, wn = Math.max(0, 1 - wd - ws - wday), g = hex(P.grey), k = st.rain > 0 ? 0.6 : st.clouds > 0.85 ? 0.3 : 0;
    var stops = [0, 1, 2, 3].map(function (i) { var a = hex(P.dawn[i]), b = hex(P.set[i]), c = hex(P.day[i]), n = hex(P.night[i]);
      return 'rgb(' + [0, 1, 2].map(function (j) { var v = a[j] * wd + b[j] * ws + c[j] * wday + n[j] * wn; return Math.round(v + (g[j] - v) * k); }).join(',') + ')'; });
    return { stops: stops, at: [0, 0.3, 0.46, 0.58], glow: wd > ws ? P.glow.dawn : P.glow.set, glowA: +(Math.max(wd, ws) * (dark ? 0.55 : 0.6) * (1 - k)).toFixed(3), dark: dark, rain: st.rain, clouds: st.clouds, hour: h };
  }
  var nClouds = -1;
  function clouds(n) {
    if (n === nClouds) return; nClouds = n; cloudBox.textContent = '';
    for (var i = 0; i < n; i++) { var c = document.createElement('i'), s = 0.6 + ((i * 37) % 10) / 10, dur = 150 + ((i * 53) % 9) * 22;
      c.style.top = (3 + ((i * 29) % 34)) + '%'; c.style.fontSize = (s * 26).toFixed(1) + 'px'; c.style.animationDuration = dur + 's'; c.style.animationDelay = (-dur * (((i * 61) % 17) / 17)).toFixed(0) + 's'; cloudBox.appendChild(c); }
  }
  function apply() {
    var s = get();
    grad.style.background = 'radial-gradient(ellipse 46% 26% at 50% 54%, rgba(' + s.glow + ',' + s.glowA + '), rgba(' + s.glow + ',0)), linear-gradient(180deg,' + s.stops.map(function (c, i) { return c + ' ' + (s.at[i] * 100) + '%'; }).join(',') + ')';
    clouds(Math.round(2 + s.clouds * 8)); el.classList.toggle('wet', s.rain > 0); rainEl.style.opacity = s.rain > 0 ? (0.35 + 0.45 * s.rain).toFixed(2) : '0';
    try { window.dispatchEvent(new Event('fpv:sky')); } catch (e) {}
  }
  function weather() {
    if (forced) return;
    var KEY = 'fpv.wx.v1', c = null; try { c = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    function use(w) { var code = w.code; st.clouds = Math.min(1, Math.max(0, (w.cloud || 0) / 100)); st.rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95 ? (w.mm > 2 || code >= 95 ? 1 : 0.5) : 0; apply(); }
    if (c && Date.now() - c.at < 20 * 60000) return use(c);
    if (!window.fetch) return;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=33.51&longitude=-112.07&current=weather_code,cloud_cover,precipitation').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.current) return; var w = { at: Date.now(), code: j.current.weather_code, cloud: j.current.cloud_cover, mm: j.current.precipitation };
      try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} use(w); }).catch(function () {});
  }
  var q = /[?&]sky=([^&]*)/.exec(location.search);
  if (q) { var p = decodeURIComponent(q[1]).split(','); forced = true; if (p[0] !== '' && !isNaN(+p[0])) st.hour = +p[0]; st.rain = p[1] === 'rain' ? 1 : 0; st.clouds = p[2] ? Math.min(1, +p[2] / 100) : st.rain ? 1 : 0.25; }
  /* Motion (Micah: "a little less static ... a slight scroll to the side ... some vertical scroll as you move from
     the top to the bottom of the page"): four layers (far ridge, mid hills, near forest, foreground pines). Each
     sways sideways very slowly and slides up as the page scrolls, nearer layers more. `anchor` is the scroll
     position where the layers sit exactly as drawn; the home flight sets it to its own end and holds the sway
     (`hold`) so its last frame lines up. */
  var layers = [].slice.call(el.querySelectorAll('.sky-l')).map(function (d, i) { return { d: d, sway: [5, 11, 20, 34][i], rate: [0.012, 0.03, 0.06, 0.11][i], cap: [0.03, 0.07, 0.13, 0.22][i] }; });
  var T = 0, last = 0, ease = 0, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, api;
  function frame(ms) {
    var dt = Math.min(0.1, (ms - last) / 1000 || 0); last = ms; ease += ((api.hold ? 0 : 1) - ease) * Math.min(1, dt * 1.5); T += dt * ease;
    var vh = window.innerHeight, px = Math.max(0, (window.pageYOffset || 0) - (api.anchor || 0));
    layers.forEach(function (L, i) { var x = still ? 0 : Math.sin(T * 0.11 + i * 0.5) * L.sway * ease, y = -Math.min(px * L.rate, vh * L.cap); L.d.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; });
    if (!document.hidden) requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) requestAnimationFrame(frame); });
  window.FPVSky = api = { anchor: 0, hold: false, get: get, set: function (o) { forced = true; for (var k in o) st[k] = o[k]; apply(); } };
  function mount() { document.body.insertBefore(el, document.body.firstChild); root.classList.add('has-sky'); apply(); weather(); requestAnimationFrame(frame); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  setInterval(function () { apply(); weather(); }, 5 * 60000);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();

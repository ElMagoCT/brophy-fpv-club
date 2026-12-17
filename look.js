/* Look concepts (2026-12-17, review only - not live). Sets <html data-look="a..e"> before
   first paint and adds a small switcher so each page can be seen in every concept.
   ?look=a..e | 0 (0 = the current site). Remove the switcher once a look is picked. */
(function () {
  var K = 'fpv.look.dev', q = /[?&]look=([abcde0])/.exec(location.search), v = null;
  try { v = q ? q[1] : (localStorage.getItem(K) || 'a'); if (q) localStorage.setItem(K, v); } catch (e) { v = q ? q[1] : 'a'; }
  var root = document.documentElement;
  function set(x) {
    v = x;
    if (x === '0') root.removeAttribute('data-look'); else root.setAttribute('data-look', x);
    try { localStorage.setItem(K, x); } catch (e) {}
    var bs = document.querySelectorAll('.lookpick button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].value === x ? 'true' : 'false');
  }
  set(v);
  document.addEventListener('DOMContentLoaded', function () {
    var d = document.createElement('div');
    d.className = 'lookpick';
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', 'Look concept');
    [['a', 'A Gates'], ['b', 'B Blocks'], ['c', 'C Drafting'], ['d', 'D Sheet'], ['e', 'E Hatch'], ['0', 'Current']].forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button'; b.value = o[0]; b.textContent = o[1];
      b.addEventListener('click', function () { set(o[0]); });
      d.appendChild(b);
    });
    document.body.appendChild(d);
    set(v);
  });
})();

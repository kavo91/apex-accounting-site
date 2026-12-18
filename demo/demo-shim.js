// Apex demo on a static page: answers the app's /api calls from a recording of a made-up
// demo workspace. Nothing is sent anywhere, and nothing is saved.
(function () {
  var data = null;
  var ready = fetch('demo-data.json').then(function (r) { return r.json(); }).then(function (d) { data = d; });
  var byPath = null;
  function index() {
    byPath = {};
    Object.keys(data).forEach(function (k) { var p = k.split('?')[0]; (byPath[p] = byPath[p] || []).push(k); });
  }
  function respond(status, body, type) {
    return new Response(body, { status: status, headers: { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-store' } });
  }
  var toastTimer;
  function toast() {
    var t = document.getElementById('apex-demo-toast');
    if (!t) {
      t = document.createElement('div'); t.id = 'apex-demo-toast'; t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99999;background:#111214;color:#F4F4F2;border:1px solid #2563FF;border-radius:10px;padding:12px 18px;font:500 15px/1.4 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4);max-width:90vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = 'This is a read-only demo with made-up records: changes are not saved.';
    t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3500);
  }
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = new URL(typeof input === 'string' ? input : input.url, location.href);
    var at = url.pathname.indexOf('/api/');
    if (at < 0) return realFetch(input, init);
    var key = url.pathname.slice(at) + url.search;
    var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    return ready.then(function () {
      if (method !== 'GET') { toast(); return respond(409, JSON.stringify({ detail: 'demo_read_only' })); }
      var hit = data[key];
      if (!hit) {
        if (!byPath) index();
        var same = byPath[key.split('?')[0]];
        if (same && same.length) hit = data[same[0]];
      }
      if (!hit) return respond(404, JSON.stringify({ detail: 'not_found' }));
      if (hit.b64) { var bin = atob(hit.body), bytes = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return respond(hit.status, bytes, hit.type); }
      return respond(hit.status, hit.body, hit.type);
    });
  };
  // No service worker on the demo page.
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register = function () { return Promise.resolve(); }; } catch (e) {}
  }
})();

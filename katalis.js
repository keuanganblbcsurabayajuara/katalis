/* KATALIS - pemuat halaman untuk GitHub Pages.
 * Tampilan dan data tetap dari Apps Script, diambil tanpa cookie Google,
 * jadi browser yang login banyak akun tidak terganggu. */
(function () {
  var API = {
    web: 'https://script.google.com/macros/s/AKfycbyMLOdBwmGKGWWLouK6tmQhACSsd0_7KoSyEGnNzvDklBdZrggD9yxLLMWVwo78PsTcRw/exec',
    form: 'https://script.google.com/macros/s/AKfycbz_BBlTKdD-vJGlte5VBt5yMyAcki7qTX9ckQWw0W-3__0wJgSOI9AsZu4GvP72FCoeWg/exec'
  };
  /* true setelah KATALIS Form dibuka untuk akses tanpa login */
  var FORM_DI_PAGES = false;
  var APP = document.body.getAttribute('data-app');
  var HAL_UTAMA = new URL('./', location.href).href;
  var HAL_FORM = new URL('form.html', location.href).href;

  function panggil(fn, args) {
    var baca = fn === 'halaman' || fn === 'getAll' || fn === 'getInfo';
    var opsi = { credentials: 'omit' };
    if (!baca) { opsi.method = 'POST'; opsi.body = JSON.stringify({ fn: fn, args: args }); }
    return fetch(API[APP] + (baca ? '?api=' + fn : ''), opsi)
      .then(function (r) { return r.text(); })
      .then(function (t) {
        if (fn === 'getAll' && FORM_DI_PAGES) t = t.split(API.form).join(HAL_FORM);
        var j;
        try { j = JSON.parse(t); } catch (e) { throw new Error('Server KATALIS belum merespons dengan benar.'); }
        if (j.gagal) throw new Error(j.gagal);
        if (fn === 'getInfo') j.data.urlKatalis = HAL_UTAMA;
        return j.data;
      });
  }

  function jalan(ok, gagal) {
    return new Proxy({}, {
      get: function (_, nama) {
        if (nama === 'withSuccessHandler') return function (f) { return jalan(f, gagal); };
        if (nama === 'withFailureHandler') return function (f) { return jalan(ok, f); };
        return function () {
          panggil(nama, Array.prototype.slice.call(arguments)).then(
            function (d) { if (ok) ok(d); },
            function (e) { if (gagal) gagal(e); });
        };
      }
    });
  }
  window.google = { script: { run: jalan() } };

  panggil('halaman').then(function (html) {
    /* izinkan tautan ke halaman form di GitHub Pages */
    html = html
      .split('(docs|drive|script)\\.google\\.com\\//')
      .join('((docs|drive|script)\\.google\\.com|[a-z0-9-]+\\.github\\.io)\\//')
      .split('/^https:\\/\\/script\\.google\\.com\\//')
      .join('/^https:\\/\\/(script\\.google\\.com|[a-z0-9-]+\\.github\\.io)\\//');
    document.open(); document.write(html); document.close();
  }).catch(function (e) {
    var p = document.getElementById('status');
    p.textContent = 'KATALIS gagal dimuat. Cek koneksi lalu muat ulang halaman ini. (' + e.message + ')';
  });
})();

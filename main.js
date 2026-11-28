(function () {
  var cfg = window.SITE || {};

  // ---------- Countdown ----------
  var target = new Date(cfg.CLASS_DATE).getTime();
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    var left = isNaN(target) ? 0 : Math.max(0, target - Date.now());
    var d = Math.floor(left / 86400000); left -= d * 86400000;
    var h = Math.floor(left / 3600000); left -= h * 3600000;
    var m = Math.floor(left / 60000); left -= m * 60000;
    var s = Math.floor(left / 1000);
    var vals = { days: pad(d), hours: pad(h), mins: pad(m), secs: pad(s) };
    document.querySelectorAll('[data-cd]').forEach(function (el) {
      el.textContent = vals[el.getAttribute('data-cd')];
    });
  }
  tick();
  setInterval(tick, 1000);

  // ---------- Modal + sticky bar ----------
  var modal = document.getElementById('modal');
  var bar = document.getElementById('bar');
  var firstInput = document.getElementById('fn');
  function openForm() {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () { firstInput && firstInput.focus(); }, 50);
  }
  function closeForm() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-open-form]').forEach(function (b) { b.addEventListener('click', openForm); });
  document.querySelectorAll('[data-close-form]').forEach(function (b) { b.addEventListener('click', closeForm); });
  document.querySelectorAll('[data-close-bar]').forEach(function (b) { b.addEventListener('click', function () { bar.hidden = true; }); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeForm(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeForm(); });

  // ---------- Sign-up → Supabase ----------
  var form = document.getElementById('reg');
  var btn = document.getElementById('submit');
  var errBox = document.getElementById('form-error');
  var params = new URLSearchParams(location.search);

  function showError(msg) { errBox.textContent = msg; }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    showError('');
    var first = form.first_name.value.trim();
    var email = form.email.value.trim().toLowerCase();
    var wa = form.whatsapp.value.trim();
    if (!first) return showError('Add your first name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return showError('That email doesn’t look right.');
    if (wa.replace(/\D/g, '').length < 7) return showError('Add your WhatsApp number with the country code.');

    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = 'Saving your seat…';

    var row = {
      first_name: first,
      email: email,
      whatsapp: wa,
      class_name: cfg.CLASS_NAME,
      class_date: cfg.CLASS_DATE,
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign')
    };

    // New Supabase keys (sb_publishable_...) go in the apikey header only.
    // Legacy anon keys (JWTs starting with eyJ) also need the Authorization header.
    var headers = {
      'apikey': cfg.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    };
    if (/^eyJ/.test(cfg.SUPABASE_ANON_KEY)) headers['Authorization'] = 'Bearer ' + cfg.SUPABASE_ANON_KEY;

    try {
      var res = await fetch(cfg.SUPABASE_URL + '/rest/v1/' + cfg.TABLE, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(row)
      });
      // 201 = saved. 409 = this email is already registered for this class: send them through anyway.
      if (res.ok || res.status === 409) {
        location.href = cfg.THANK_YOU_URL;
        return;
      }
      var detail = await res.text();
      console.error('Supabase error', res.status, detail);
      showError('Something went wrong. Try again in a moment.');
    } catch (err) {
      console.error(err);
      showError('Connection problem. Check your internet and try again.');
    }
    btn.disabled = false;
    btn.textContent = label;
  });
})();

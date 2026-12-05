(function () {
  var root = document.documentElement;
  function systemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function currentTheme() {
    var saved = null;
    try { saved = localStorage.getItem('portfolio-theme'); } catch (_) {}
    return saved === 'dark' || saved === 'light' ? saved : systemTheme();
  }
  function syncHairline(t) {
    var frame = document.querySelector('iframe.instrument-embed.hairline');
    if (frame) {
      var target = 'figures/hairline-tier-bank.html?play=1&theme=' + t;
      // src is not in the markup: set it once here, so the frame loads once with the right theme
      if (frame.getAttribute('src') !== target) frame.setAttribute('src', target);
    }
    var bench = document.querySelector('.instrument-bar a[href*="hairline-tier-bank"]');
    if (bench) bench.setAttribute('href', 'figures/hairline-tier-bank.html?play=1&theme=' + t);
  }
  function apply(t, persist) {
    root.setAttribute('data-theme', t);
    if (persist) { try { localStorage.setItem('portfolio-theme', t); } catch (_) {} }
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.textContent = t === 'dark' ? 'Light' : 'Dark';
      btn.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' mode');
    });
    syncHairline(t);
  }
  apply(currentTheme(), false);
  window.addEventListener('DOMContentLoaded', function () {
    if (!document.querySelector('[data-theme-toggle]')) {
      var crumb = document.querySelector('.crumb');
      if (crumb) {
        crumb.style.display = 'flex';
        crumb.style.justifyContent = 'space-between';
        crumb.style.alignItems = 'center';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-toggle';
        btn.setAttribute('data-theme-toggle', '');
        crumb.appendChild(btn);
      }
    }
    apply(currentTheme(), false);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
      });
    });
  });
})();

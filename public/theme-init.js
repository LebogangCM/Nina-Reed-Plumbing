(function () {
  try {
    var preference = localStorage.getItem('nr-theme-preference') || 'light';
    if (!['light', 'dark', 'system'].includes(preference)) preference = 'light';
    var dark = preference === 'dark' || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.style.colorScheme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0d1719' : '#f5f4ef');
  } catch (_) {
    document.documentElement.dataset.theme = 'light';
  }
})();

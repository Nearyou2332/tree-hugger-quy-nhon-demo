(() => {
  const root = document.documentElement;
  const language = document.querySelector('.language');
  const pageLinks = document.querySelectorAll('a[data-page-link]');

  function setLanguage(lang) {
    root.lang = lang;
    const vi = lang === 'vi';
    language.setAttribute('aria-label', vi ? 'Switch to English' : 'Chuyển sang tiếng Việt');

    document.querySelectorAll('img[data-alt-vi]').forEach(image => {
      image.dataset.altEn ??= image.alt;
      image.alt = vi ? image.dataset.altVi : image.dataset.altEn;
    });

    pageLinks.forEach(link => {
      const target = new URL(link.href);
      target.searchParams.set('lang', lang);
      link.href = target.href;
    });
  }

  const address = new URL(location.href);
  const incoming = address.searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem('tree-language'); } catch {}
  setLanguage(incoming === 'en' || incoming === 'vi' ? incoming : saved === 'en' ? 'en' : 'vi');

  language.addEventListener('click', () => {
    setLanguage(root.lang === 'vi' ? 'en' : 'vi');
    try { localStorage.setItem('tree-language', root.lang); } catch {}
    if (address.searchParams.has('lang')) {
      address.searchParams.set('lang', root.lang);
      try { history.replaceState(history.state, '', address); } catch {}
    }
  });
})();

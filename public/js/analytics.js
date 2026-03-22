// Load Plausible analytics if configured (privacy-friendly, no cookies)
(async function() {
  try {
    const res = await fetch('/api/config/public');
    if (!res.ok) return;
    const config = await res.json();
    if (!config.plausibleDomain) return;

    const script = document.createElement('script');
    script.defer = true;
    script.setAttribute('data-domain', config.plausibleDomain);
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
  } catch {
    // Analytics not critical — fail silently
  }
})();

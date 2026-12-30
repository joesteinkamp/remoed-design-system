// Light or dark, remembered between pages. Runs in <head> so a page never flashes the wrong one.
const root = document.documentElement;
const stored = () => { try { return localStorage.getItem('ivwork-theme') ?? localStorage.getItem('remoed-theme'); } catch { return null; } };
if (stored()) root.dataset.theme = stored();

function syncFrames() {
  const theme = root.dataset.theme || '';
  for (const frame of document.querySelectorAll('iframe.docs-preview-frame')) {
    try { frame.contentWindow?.postMessage({type: 'ivwork-theme', theme}, '*'); } catch { /* ignore */ }
  }
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object' || data.type !== 'ivwork-height') return;
  const h = Math.min(2600, Math.max(640, Math.round(Number(data.height) || 900)));
  for (const frame of document.querySelectorAll('iframe.docs-preview-frame')) {
    if (frame.contentWindow === event.source) frame.style.height = `${h}px`;
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.docs-menu');
  if (menu) {
    if (matchMedia('(max-width: 48rem)').matches) menu.open = false;
    // Keep the current page in sight when the menu is taller than the window.
    const here = menu.querySelector('[aria-current]');
    if (here && here.offsetTop > menu.clientHeight) menu.scrollTop = here.offsetTop - menu.clientHeight / 2;
  }

  const button = document.getElementById('docs-theme');
  const dark = () => (root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
  const label = () => { button.textContent = dark() ? 'Show light mode' : 'Show dark mode'; };
  button.hidden = false;
  button.onclick = () => {
    root.dataset.theme = dark() ? 'light' : 'dark';
    try { localStorage.setItem('ivwork-theme', root.dataset.theme); } catch { /* not remembered */ }
    label();
    syncFrames();
  };
  label();

  for (const frame of document.querySelectorAll('iframe.docs-preview-frame')) {
    frame.addEventListener('load', syncFrames);
  }

  const shell = document.querySelector('.docs-frame-shell');
  const vpButtons = [...document.querySelectorAll('[data-vp]')];
  if (shell && vpButtons.length) {
    const setVp = (btn) => {
      const vp = btn.dataset.vp;
      shell.style.width = vp === '100%' ? '100%' : `${vp}px`;
      for (const b of vpButtons) {
        const active = b === btn;
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active) b.dataset.variant = 'primary';
        else delete b.dataset.variant;
      }
    };
    for (const btn of vpButtons) btn.addEventListener('click', () => setVp(btn));
  }

  const jump = document.getElementById('docs-example-jump');
  if (jump) {
    jump.addEventListener('change', () => {
      if (jump.value) location.href = jump.value;
    });
  }

  const pillarButtons = [...document.querySelectorAll('[data-pillar]')];
  const cards = [...document.querySelectorAll('[data-pillar-card]')];
  if (pillarButtons.length && cards.length) {
    for (const btn of pillarButtons) {
      btn.addEventListener('click', () => {
        const pillar = btn.dataset.pillar;
        for (const b of pillarButtons) {
          const active = b === btn;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (active) b.dataset.variant = 'primary';
          else delete b.dataset.variant;
        }
        for (const card of cards) {
          card.hidden = pillar !== 'All' && card.dataset.pillarCard !== pillar;
        }
      });
    }
  }
});

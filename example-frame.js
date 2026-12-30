// Theme sync and safe static preview behavior for embedded example frames.
const root = document.documentElement;
const stored = () => { try { return localStorage.getItem('ivwork-theme') ?? localStorage.getItem('remoed-theme'); } catch { return null; } };
if (stored()) root.dataset.theme = stored();

function postHeight() {
  if (window.parent === window) return;
  const h = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
  try { window.parent.postMessage({type: 'ivwork-height', height: h}, '*'); } catch { /* ignore */ }
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object' || data.type !== 'ivwork-theme') return;
  if (data.theme === 'light' || data.theme === 'dark') root.dataset.theme = data.theme;
  else delete root.dataset.theme;
});

function showNotice(text) {
  let banner = document.getElementById('rm-static-preview-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'rm-static-preview-banner';
    banner.className = 'rm-banner';
    banner.dataset.status = 'info';
    banner.setAttribute('role', 'status');
    banner.style.margin = 'var(--spacing-3) var(--spacing-4) 0';
    const body = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'rm-banner-title';
    const msg = document.createElement('p');
    msg.className = 'rm-static-preview-msg';
    body.append(title, msg);
    banner.append(body);
    const host = document.querySelector('main') || document.body;
    host.prepend(banner);
  }
  banner.querySelector('.rm-banner-title').textContent = 'Static design preview';
  banner.querySelector('.rm-static-preview-msg').textContent = text;
  banner.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  postHeight();
}

document.addEventListener('DOMContentLoaded', () => {
  document.addEventListener('submit', (event) => {
    event.preventDefault();
    showNotice('Static design preview — forms are disabled in the doc site.');
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href="#preview-link"]');
    if (!link) return;
    event.preventDefault();
    const route = link.dataset.route;
    showNotice(route
      ? `Static design preview — "${route}" is not included in the 29 example snapshots.`
      : 'Static design preview — this route is disabled in the doc site.');
  });
  postHeight();
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(postHeight);
    ro.observe(document.documentElement);
    if (document.body) ro.observe(document.body);
  }
});
window.addEventListener('load', postHeight);

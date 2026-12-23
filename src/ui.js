export const esc = (t) =>
  String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const ICONE = {
  voltar: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  som: '<svg viewBox="0 0 24 24"><path d="M4 9.5h4l5-4v13l-5-4H4zM16.5 9a4 4 0 0 1 0 6"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  seta: '<svg class="seta" viewBox="0 0 24 24"><path d="M5 12h13m-5-6 6 6-6 6"/></svg>',
  pular: '<svg viewBox="0 0 24 24"><path d="M6 6l6 6-6 6M13 6l6 6-6 6"/></svg>',
  traduzir: '<svg viewBox="0 0 24 24"><path d="M4 6h9M8.5 4v2M6 6c0 3.5 3 6.5 6 7.5M12 6c-.5 3.5-3.5 6.5-7 7.5M13 20l4-9 4 9M14.4 17h5.2"/></svg>',
  calendario: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  semente: '<svg viewBox="0 0 24 24"><path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6M12 14c0-3 2-5 6-5 0 3-2 5-6 5"/></svg>',
  google:
    '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z"/></svg>',
};

export function crop(src, x, y, w, h, classe = 'arte') {
  return `<svg class="${classe}" viewBox="${x} ${y} ${w} ${h}"><image href="${src}" width="1440" height="900"/></svg>`;
}

export function pilulas(total, feitos, atual) {
  let s = '';
  for (let i = 0; i < total; i++) s += `<i class="${i < feitos ? 'feito' : i === atual ? 'atual' : ''}"></i>`;
  return `<div class="pilulas">${s}</div>`;
}

export function vaso() {
  return '<svg viewBox="0 0 40 44" width="30" height="34"><path d="M20 24V14" stroke="#2f8f86" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M20 16c-7 0-9-5-9-8 6 0 9 3 9 8z" fill="#66bf98"/><path d="M20 16c1-6 5-8 10-8 0 5-4 8-10 8z" fill="#2f8f86"/><path d="M9 24h22l-3 17H12z" fill="#c9705f" stroke="#6b2f2b" stroke-width="2"/><rect x="7" y="21" width="26" height="6" rx="2" fill="#c9705f" stroke="#6b2f2b" stroke-width="2"/></svg>';
}

export function respelada(t) {
  return String(t)
    .split(' ')
    .map((w) => w.split('-').map((sil) => (sil && sil === sil.toUpperCase() && sil !== sil.toLowerCase() ? `<b>${esc(sil.toLowerCase())}</b>` : esc(sil))).join('<i>·</i>'))
    .join(' ');
}

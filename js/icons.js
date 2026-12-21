// Saphaya Sri Lanka — Inline Vector Brand Marks & UI Icons

const EMBLEM_PATHS = {
  dark: `
    <path d="M50 4C46 14 14 52 14 78c0 21.5 16.2 38 36 38s36-16.5 36-38C86 52 54 14 50 4z" fill="#0E2A47"/>
    <g fill="#FDFBF7">
      <path d="M50 44c6.2 9.5 8.8 19.5 7.4 29.8L50 85.5l-7.4-11.7C41.2 63.5 43.8 53.5 50 44z"/>
      <path d="M35.5 52.5c6.4 5.2 10.6 13.8 12.2 25.5L46 86c-8.2-4.5-12.5-13.2-10.5-33.5z"/>
      <path d="M64.5 52.5c2 20.3-2.3 29-10.5 33.5l-1.7-8c1.6-11.7 5.8-20.3 12.2-25.5z"/>
      <path d="M23.5 67c8.2 1.2 15 6.8 19.2 17.5L40 89c-8.8-2.2-14.6-8.4-16.5-22z"/>
      <path d="M76.5 67c-1.9 13.6-7.7 19.8-16.5 22l-2.7-4.5C61.5 73.8 68.3 68.2 76.5 67z"/>
      <path d="M29.5 87.5c6.8-.4 12.6 1.2 17.5 4.8-6.4 2.4-13.4 1.6-17.5-4.8z"/>
      <path d="M70.5 87.5c-4.1 6.4-11.1 7.2-17.5 4.8 4.9-3.6 10.7-5.2 17.5-4.8z"/>
    </g>
    <path d="M50 86v30" stroke="#C29B57" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M27 89.5c7.5 5.6 15.6 6.8 23 1.5 7.4 5.3 15.5 4.1 23-1.5" stroke="#C29B57" stroke-width="2.3" stroke-linecap="round" fill="none"/>
  `,
  light: `
    <path d="M50 4C46 14 14 52 14 78c0 21.5 16.2 38 36 38s36-16.5 36-38C86 52 54 14 50 4z" fill="rgba(253,251,247,0.12)" stroke="#F9F6F0" stroke-width="2.5"/>
    <g fill="#F9F6F0">
      <path d="M50 44c6.2 9.5 8.8 19.5 7.4 29.8L50 85.5l-7.4-11.7C41.2 63.5 43.8 53.5 50 44z"/>
      <path d="M35.5 52.5c6.4 5.2 10.6 13.8 12.2 25.5L46 86c-8.2-4.5-12.5-13.2-10.5-33.5z"/>
      <path d="M64.5 52.5c2 20.3-2.3 29-10.5 33.5l-1.7-8c1.6-11.7 5.8-20.3 12.2-25.5z"/>
      <path d="M23.5 67c8.2 1.2 15 6.8 19.2 17.5L40 89c-8.8-2.2-14.6-8.4-16.5-22z"/>
      <path d="M76.5 67c-1.9 13.6-7.7 19.8-16.5 22l-2.7-4.5C61.5 73.8 68.3 68.2 76.5 67z"/>
      <path d="M29.5 87.5c6.8-.4 12.6 1.2 17.5 4.8-6.4 2.4-13.4 1.6-17.5-4.8z"/>
      <path d="M70.5 87.5c-4.1 6.4-11.1 7.2-17.5 4.8 4.9-3.6 10.7-5.2 17.5-4.8z"/>
    </g>
    <path d="M50 86v30" stroke="#C29B57" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M27 89.5c7.5 5.6 15.6 6.8 23 1.5 7.4 5.3 15.5 4.1 23-1.5" stroke="#C29B57" stroke-width="2.3" stroke-linecap="round" fill="none"/>
  `
};

export function renderEmblem(variant = 'dark', size = 34) {
  const inner = variant === 'light' ? EMBLEM_PATHS.light : EMBLEM_PATHS.dark;
  const h = Math.round(size * 1.24);
  return `<svg class="brand-emblem" viewBox="0 0 100 124" width="${size}" height="${h}" aria-hidden="true">${inner}</svg>`;
}

export function renderBrandMark(variant = 'dark', showSubtitle = true, brandName = 'SAPHAYA', subtitle = 'SRI LANKA') {
  if (variant === 'icon') {
    return renderEmblem('dark', 36);
  }
  const colorClass = variant === 'light' ? 'brand-lockup--light' : 'brand-lockup--dark';
  return `
    <span class="brand-lockup ${colorClass}">
      ${renderEmblem(variant, 32)}
      <span class="brand-lockup__text">
        <span class="brand-lockup__name">${escapeHtml(brandName)}</span>
        ${showSubtitle ? `<span class="brand-lockup__sub">${escapeHtml(subtitle)}</span>` : ''}
      </span>
    </span>
  `;
}

const ICONS = {
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  'calendar': '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
  'car': '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  'compass': '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  'check': '<polyline points="20 6 9 17 4 12"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'play': '<polygon points="6 4 20 12 6 20 6 4"/>',
  'pause': '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  'phone': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'whatsapp': '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  'menu': '<line x1="4" x2="20" y1="7" y2="7"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="17" y2="17"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'lock': '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'edit': '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  'trash': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  'print': '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'credit-card': '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  'building': '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M16 10h.01M8 10h.01M12 14h.01M16 14h.01M8 14h.01"/>',
  'volume': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  'volume-x': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" x2="17" y1="9" y2="15"/><line x1="17" x2="23" y1="9" y2="15"/>',
  'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'logout': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  'refresh': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  'luggage': '<path d="M6 20h0a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h0"/><path d="M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14"/><path d="M10 20h4"/><circle cx="16" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>',
  'leaf': '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  'image': '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'film': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M17 3v18M3 7.5h4M3 12h18M3 16.5h4M17 7.5h4M17 16.5h4"/>',
  'message': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'
};

export function icon(name, size = 18, className = '') {
  const path = ICONS[name] || '';
  const filled = name === 'star' || name === 'play';
  return `<svg class="ui-icon ${className}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${filled ? '1.5' : '1.75'}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function renderStars(rating = 5, size = 14) {
  const full = Math.round(rating);
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="${i <= full ? 'star-filled' : 'star-empty'}">${icon('star', size)}</span>`;
  }
  return `<span class="star-row" aria-label="${rating} out of 5 stars">${html}</span>`;
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatUSD(amount) {
  const num = Number(amount) || 0;
  return '$' + num.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function buildWhatsAppUrl(phoneNumber, message) {
  const clean = String(phoneNumber || '94715510150').replace(/\D/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

// Chhote UI helpers: header, sheet, toast, chips, phone buttons.
import { I } from './icons.js';
export { I };

export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
export const waLink = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '92' + d.slice(1); return 'https://wa.me/' + d; };

export function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800);
}

export function shell(title, sub, body, back) {
  $('#app').innerHTML = `
    <div class="appbar">
      ${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${I.back}</a>` : '<img class="av" src="../jamiat.png" alt="">'}
      <div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>
      <button class="icon-btn" id="meBtn" aria-label="Account">${I.user}</button>
    </div>
    <main class="main">${body}</main>`;
  return $('.main');
}

export function sheet(html) {
  const s = document.createElement('div'); s.className = 'scrim';
  s.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
  s.onclick = e => { if (e.target === s) s.remove(); };
  document.body.appendChild(s); return s;
}

export const chips = (items, on, attr) => `<div class="chips">${items.map(([k, l, n]) =>
  `<button class="chip ${on === k ? 'on' : ''}" data-${attr}="${esc(k)}">${esc(l)}${n == null ? '' : `<span class="n">${n}</span>`}</button>`).join('')}</div>`;

export const select = (id, opts, val, first) => `<select class="input" id="${id}">${first ? `<option value="">${esc(first)}</option>` : ''}${opts.map(o => {
  const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val || '') ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;

/** Call · WhatsApp · Save — teen button */
export function phoneButtons(p) {
  if (!p.phone) return '';
  const vc = esc(JSON.stringify({ name: p.name, phone: p.phone }));
  return `<div class="mbtns"><a class="mb c" href="tel:${esc(p.phone)}">${I.phone}<span>Call</span></a>
    <a class="mb w" href="${waLink(p.phone)}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp</span></a>
    <button class="mb s" data-vc="${vc}">${I.uplus}<span>Save</span></button></div>`;
}
// Contact save: phone ki contact app mein khulta hai (.vcf)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vc]'); if (!b) return;
  e.stopPropagation();
  const o = JSON.parse(b.dataset.vc);
  const vcf = `BEGIN:VCARD\nVERSION:3.0\nFN:${o.name} UET J\nTEL;TYPE=CELL:${o.phone}\nEND:VCARD`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' })); a.download = (o.name || 'contact') + '.vcf'; a.click();
}, true);

export const since = iso => {
  if (!iso) return '';
  const t = typeof iso === 'object' && iso.toDate ? iso.toDate() : new Date(iso);
  const d = Math.floor((Date.now() - t) / 864e5);
  return d <= 0 ? 'today' : d === 1 ? '1 day ago' : d < 30 ? d + ' days ago' : d < 365 ? Math.floor(d / 30) + ' mo ago' : Math.floor(d / 365) + ' yr ago';
};

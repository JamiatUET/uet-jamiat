// App ki shuruaat: login → access → screens.
import { login, logout, onUser, auth } from './fb.js';
import { S, start, stop, onChange, can, myName } from './store.js';
import { shell, sheet, toast, esc, I, $ } from './ui.js';
import { home, tanzeem, requests, events } from './pages.js';

const ROUTES = { '': home, tanzeem, requests, events };
const route = () => location.hash.replace(/^#\/?/, '').split('/')[0];
let scrollKeep = 0;

function render() {
  if (!auth.currentUser) return loginScreen();
  if (!S.me) return noAccess();
  if (document.querySelector('.scrim')) return; // sheet khuli ho to peeche wali screen na badlo
  const r = route(), fn = ROUTES[r] || home;
  if ((r === 'tanzeem' && !(can('tanzeem') || can('requests'))) || (r === 'requests' && !can('requests')) || (r === 'events' && !can('events'))) return home();
  scrollKeep = window.scrollY; fn(); window.scrollTo(0, scrollKeep);
  const me = $('#meBtn'); if (me) me.onclick = accountSheet;
}

function loginScreen() {
  $('#app').innerHTML = `<div class="login2">
    <img src="../jamiat.png" alt="" class="lg">
    <h1>Jamiat UET</h1><p>Apni Gmail se login karein</p>
    <button class="btn btn-white btn-block" id="g">
      <svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
      Sign in with Google</button>
    <small>Sirf woh Gmail chalegi jo Nazim-e-Jamia ne aap ke naam pe lagayi ho.</small></div>`;
  $('#g').onclick = () => login().catch(e => toast(e.message));
}

function noAccess() {
  shell('Jamiat UET', auth.currentUser.email, `<div class="empty">${I.shield}<div><b>Is Gmail ki abhi ijazat nahi.</b><br>Nazim-e-Jamia se kahein ke Tanzeem mein aap ke card pe yeh Gmail laga dein:<br><b>${esc(auth.currentUser.email)}</b></div>
    <button class="btn btn-sv" id="out" style="margin-top:16px">Doosri Gmail se login</button></div>`);
  $('#out').onclick = () => logout();
  $('#meBtn').onclick = () => logout();
}

function accountSheet() {
  const s = sheet(`<h3>${esc(myName())}</h3><div class="subt">${esc(S.email)}</div>
    <div class="sec">Meri zimmedariyan</div>
    ${(S.me.roles || []).map(r => `<div class="rrow"><b>${esc(r.type)}</b><span>${esc(r.unit && r.unit !== 'UET' ? r.unit : '')}</span></div>`).join('') || '<div class="hint">—</div>'}
    <button class="btn btn-sv btn-block" id="out" style="margin-top:14px">${I.logout} Logout</button>`);
  s.querySelector('#out').onclick = () => { s.remove(); logout(); };
}

onUser(async u => {
  if (!u) { stop(); return render(); }
  $('#app').innerHTML = '<div class="spinner"></div>';
  try { await start(u); } catch (e) { toast(e.message); }
  render();
});
onChange(render);
window.addEventListener('hashchange', () => { window.scrollTo(0, 0); scrollKeep = 0; render(); });
// sheet band hone ke baad screen taaza karo (agar data badla ho)
new MutationObserver(() => { if (!document.querySelector('.scrim') && S.me) render(); }).observe(document.body, { childList: true });

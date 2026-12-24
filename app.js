/* Jamiat UET — website + members app */
(function () {
  'use strict';
  const API = (window.APP_CONFIG && window.APP_CONFIG.API_URL || '').trim();
  const FORM_ID = '1q-1HJaF2PjvdwCikCbF-bOJiNxZfvP2lB8nvZSN6atE';
  const FORM_URL = 'https://docs.google.com/forms/d/' + FORM_ID + '/viewform';
  const $app = document.getElementById('app');
  const S = {
    token: localStorage.getItem('uj_token') || '',
    user: JSON.parse(localStorage.getItem('uj_user') || 'null'),
    site: JSON.parse(localStorage.getItem('uj_site') || '{}'),
    items: [], statuses: [], lateHours: 48,
    filter: 'all', zoneFilter: 'all', q: '', section: 'zones', meta: null
  };
  const DEFAULT_ZONES = ['Main Block Zone', 'Annexe Block Zone', 'Chemical Zone', 'KSK Campus'];
  const SPECIAL = ['Girls', 'Others'];
  const realZones = () => (S.meta && S.meta.zones) || DEFAULT_ZONES;
  const zoneOrder = () => [...new Set(realZones().concat(SPECIAL))];
  const PERM_LABELS = { requests: 'Membership requests', tanzeem: 'Tanzeem', reports: 'Monthly reports', finance: 'Finance', media: 'Media' };
  const ROLE_LABELS = { admin: 'Nazim-e-Jamia (full access)', zone: 'Nazim Zone', member: 'Member' };
  const NEW = 'New';
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; const b = document.getElementById('pwaBtn'); if (b) b.classList.remove('hidden'); });

  // ---------- icons ----------
  const sv = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  const I = {
    phone: sv('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.4-.5.3-.5v-.5c0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c.7.3 1.3.5 1.7.6a4.2 4.2 0 0 0 1.9.1 3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6zm8.4-18.2A11.8 11.8 0 0 0 1.8 17.8L.1 24l6.3-1.7a11.8 11.8 0 0 0 5.6 1.4 11.8 11.8 0 0 0 8.4-20.1z"/></svg>',
    check: sv('<path d="M20 6 9 17l-5-5"/>'),
    send: sv('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
    users: sv('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    inbox: sv('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>'),
    chart: sv('<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>'),
    wallet: sv('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h2M2 10h20"/>'),
    media: sv('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>'),
    file: sv('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
    logout: sv('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    back: sv('<path d="m15 18-6-6 6-6"/>'),
    refresh: sv('<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5"/>'),
    search: sv('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
    filter: sv('<path d="M3 5h18M6 12h12M10 19h4"/>'),
    key: sv('<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>'),
    bell: sv('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
    menu: sv('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    book: sv('<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>'),
    megaphone: sv('<path d="m3 11 18-8v18L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
    sitemap: sv('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M5 17v-3h14v3M12 7v7"/>'),
    star: sv('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'),
    shield: sv('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    circle: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>'),
    trip: sv('<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>'),
    ball: sv('<circle cx="12" cy="12" r="10"/><path d="M12 2a15 15 0 0 1 0 20M2 12h20M4.9 4.9c3.9 2.6 10.3 2.6 14.2 0M4.9 19.1c3.9-2.6 10.3-2.6 14.2 0"/>'),
    android: sv('<path d="M5 16V9h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM8 18v3M16 18v3M3 10v5M21 10v5M7.5 9A4.5 4.5 0 0 1 12 5a4.5 4.5 0 0 1 4.5 4M9 3l1.5 2M15 3l-1.5 2"/>'),
    apple: sv('<path d="M12 7c1.5-2.5 4-2.5 4-2.5s0 2.5-2 3.5M17 13c0-2 1.5-3 2-3.5-1-1.5-2.6-2-4-2-1.6 0-2.4.8-3 .8s-1.5-.8-3-.8C6.5 7.5 4 9.5 4 13.5 4 17.5 7 22 9 22c1 0 1.8-.7 3-.7s2 .7 3 .7c1.4 0 3-2.2 4-4.5-1.5-.6-2-2.4-2-4.5z"/>'),
    monitor: sv('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    download: sv('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
    ext: sv('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>'),
    ig: sv('<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>'),
    trash: sv('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    uplus: sv('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    mail: sv('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
    pause: sv('<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'),
    play: sv('<path d="m6 3 14 9-14 9z"/>'),
    copy: sv('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg>'
  };

  // ---------- helpers ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800); }
  function ago(iso) {
    const d = (Date.now() - new Date(iso).getTime()) / 1000;
    if (isNaN(d)) return '';
    if (d < 3600) { const m = Math.max(1, Math.round(d / 60)); return m + (m === 1 ? ' minute ago' : ' minutes ago'); }
    if (d < 86400) { const h = Math.round(d / 3600); return h + (h === 1 ? ' hour ago' : ' hours ago'); }
    const n = Math.round(d / 86400); return n + (n === 1 ? ' day ago' : ' days ago');
  }
  const isTz = a => a.status === 'Already in Tanzeem';
  const LV_SHORT = { Rukn: 'RUKAN', Umeedwar: 'UWR', Rafiq: 'RFQ', Karkun: 'KARKUN' };
  const isLate = a => a.status === NEW && (Date.now() - new Date(a.timestamp).getTime()) > S.lateHours * 3600 * 1000;
  const stClass = s => ({ 'New': 'st-new', 'Contacted': 'st-contacted', 'Meeting done': 'st-good', 'Added to group': 'st-good', 'Already in Tanzeem': 'st-good' }[s] || 'st-closed');
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  function waLink(p) { let d = String(p || '').replace(/\D/g, ''); if (d[0] === '0') d = '92' + d.slice(1); return 'https://wa.me/' + d; }
  const isAdmin = () => S.user && S.user.role === 'admin';
  const canManageUsers = () => S.user && (S.user.role === 'admin' || S.user.role === 'zone');
  const hasPerm = p => S.user && (S.user.role === 'admin' || (S.user.perms || ['requests']).indexOf(p) >= 0);
  async function loadMeta(force) { if (S.meta && !force) return S.meta; const j = await api('meta'); S.meta = j; return j; }
  function imgUrl(u) {
    u = String(u || '').trim();
    const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
    return m ? 'https://lh3.googleusercontent.com/d/' + m[1] + '=w1200' : u;
  }

  // ---------- fast loading: keep read data on the phone, refresh quietly in the background ----------
  // TTL = how long data counts as fresh (no network at all). After that it is still shown instantly and refreshed behind the scenes.
  const MIN = 60000;
  const TTL = { eventPeople: 360 * MIN, events: 360 * MIN, meta: 60 * MIN, structure: 30 * MIN, msgPeople: 60 * MIN, site: 60 * MIN, media: 15 * MIN, reports: 10 * MIN, getReport: 10 * MIN, progress: 10 * MIN, stats: 5 * MIN, list: 5 * MIN, members: 5 * MIN, memberHistory: 5 * MIN, users: 10 * MIN, inbox: 1 * MIN, finance: 5 * MIN };
  // after a change, which saved data is out of date (anything not listed here keeps its data)
  const STATIC = ['eventPeople', 'events', 'meta', 'structure', 'msgPeople', 'site', 'media', 'reports', 'getReport', 'progress'];
  const DIRTY = {
    saveEvent: ['events', 'eventPeople'], importEvent: ['events', 'eventPeople'], updatePerson: ['events', 'eventPeople'], movePeople: ['events', 'eventPeople'],
    personToMember: ['events', 'eventPeople'], fromApplication: ['events', 'eventPeople'], mergeApp: ['eventPeople'], saveMember: ['eventPeople', 'structure', 'msgPeople'], deleteMember: ['eventPeople', 'structure', 'msgPeople'], update: ['eventPeople'],
    saveZone: ['meta', 'structure', 'progress'], saveUnit: ['meta', 'structure', 'progress'], deleteUnit: ['meta', 'structure', 'progress'], savePosition: ['structure'], deletePosition: ['structure'],
    assignResp: ['meta', 'structure', 'msgPeople'], transferMember: ['structure', 'msgPeople', 'eventPeople'], saveUser: ['msgPeople'], deleteUser: ['msgPeople'], saveAccount: ['msgPeople'], setActive: ['msgPeople'],
    saveMedia: ['media', 'site'], saveCoverage: ['media'], saveReport: ['reports', 'getReport', 'progress'], saveNisaab: [], sendMessage: [], reply: [], thread: []
  };
  const CK = 'ujc:';
  const ckey = (action, body) => CK + ((S.user && S.user.username) || '-') + ':' + action + ':' + JSON.stringify(body || {});
  const MEM = {};
  function cget(k) { if (MEM[k]) return MEM[k]; try { const v = localStorage.getItem(k); if (v) return (MEM[k] = JSON.parse(v)); } catch (e) { } return null; }
  function cset(k, txt) { const v = { t: Date.now(), d: txt }; MEM[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { cclear(x => !x.includes(':eventPeople:')); try { localStorage.setItem(k, JSON.stringify(v)); } catch (e2) { } } }
  function cclear(test) { Object.keys(MEM).forEach(k => { if (!test || test(k)) delete MEM[k]; }); try { Object.keys(localStorage).filter(k => k.startsWith(CK) && (!test || test(k))).forEach(k => localStorage.removeItem(k)); } catch (e) { } }
  function cdirty(action) {
    if (['sendMessage', 'reply', 'thread'].includes(action)) return cclear(k => k.split(':')[2] === 'inbox');
    const list = DIRTY[action] || [];
    cclear(k => { const a = k.split(':')[2]; return list.includes(a) || (!STATIC.includes(a) && a !== 'inbox'); });
  }
  const BG = {};
  let bgRerender = null;
  async function netApi(action, body) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, token: S.token }, body)) });
    const txt = await r.text(); const j = JSON.parse(txt);
    if (!j.ok && j.error === 'SESSION_EXPIRED') { logout(true); throw new Error('Your session has expired. Please sign in again.'); }
    if (!j.ok) throw new Error(j.error || 'Something went wrong. Please try again.');
    return { j, txt };
  }
  function busy(on) { const b = document.getElementById('rfBtn'); if (b) b.classList.toggle('spin', !!on); }
  async function api(action, body = {}) {
    if (window.MOCK_API) return window.MOCK_API(action, Object.assign({ token: S.token }, body));
    if (!API) throw new Error('The app is not configured yet.');
    if (TTL[action] && S.token) {
      const k = ckey(action, body), c = cget(k);
      if (c) {
        if (Date.now() - c.t > TTL[action] && !BG[k]) {
          // show saved data now, fetch new data quietly; redraw only if something actually changed
          BG[k] = 1; busy(true);
          netApi(action, body).then(({ txt }) => { const changed = txt !== c.d; cset(k, txt); if (changed) { clearTimeout(bgRerender); bgRerender = setTimeout(softRender, 150); } })
            .catch(() => { }).finally(() => { delete BG[k]; if (!Object.keys(BG).length) busy(false); });
        }
        return JSON.parse(c.d);
      }
      busy(true);
      try { const { j, txt } = await netApi(action, body); cset(k, txt); return j; } finally { if (!Object.keys(BG).length) busy(false); }
    }
    const { j } = await netApi(action, body);
    if (!['login', 'logout', 'forgotPassword', 'changePassword', 'resetPassword'].includes(action)) cdirty(action);
    return j;
  }
  // redraw the current page with fresh data, unless the person is in the middle of typing or has a sheet open
  function softRender() {
    const ae = document.activeElement;
    if (document.querySelector('.scrim,.lightbox') || (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) return;
    const y = window.scrollY; render(); setTimeout(() => window.scrollTo(0, y), 60);
  }
  function hardRefresh() { cclear(); render(); }

  async function loadSite() {
    try {
      const j = await api('site');
      S.site = { config: j.config || {}, activities: j.activities || [], gallery: j.gallery || [], feed: j.feed || [] };
      localStorage.setItem('uj_site', JSON.stringify(S.site));
    } catch (e) { }
    initPush();
  }
  const cfg = () => S.site.config || {};

  // ---------- push (OneSignal) ----------
  let pushReady = false;
  function initPush() {
    if (pushReady || !cfg().oneSignalAppId) return;
    pushReady = true;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(async function (OneSignal) {
      try {
        const base = location.pathname.replace(/[^/]*$/, '');
        await OneSignal.init({ appId: cfg().oneSignalAppId, serviceWorkerPath: base.slice(1) + 'OneSignalSDKWorker.js', serviceWorkerParam: { scope: base } });
        if (S.user) await OneSignal.login(S.user.username);
      } catch (e) { console.warn('push', e); }
    });
  }
  function pushLogin() { if (window.OneSignalDeferred && S.user) OneSignalDeferred.push(async O => { try { await O.login(S.user.username); } catch (e) { } }); }
  function askPush() {
    if (!cfg().oneSignalAppId) return toast('Notifications have not been set up yet.');
    OneSignalDeferred.push(async O => { try { await O.Notifications.requestPermission(); await O.login(S.user.username); toast(O.Notifications.permission ? 'Notifications are on' : 'Permission was not granted'); render(); } catch (e) { toast('Could not turn on notifications'); } });
  }
  function pushEnabled() { try { return window.OneSignal && OneSignal.Notifications && OneSignal.Notifications.permission; } catch (e) { return false; } }

  // ---------- routing ----------
  const route = () => (location.hash || '#/').slice(1);
  window.addEventListener('hashchange', () => { document.querySelectorAll('.scrim,.lightbox').forEach(x => x.remove()); render(); window.scrollTo(0, 0); });
  function render() {
    const r = route();
    if (r.startsWith('/app')) {
      if (!S.token) { location.hash = '#/login'; return; }
      const sub = r.split('/')[2] || 'home';
      return ({ home: renderHome, joining: renderJoining, dashboard: renderProgress, progress: renderProgress, accounts: renderAccounts, zones: renderStructure, structure: renderStructure, tanzeem: renderTanzeem, report: renderReports, events: renderEvents, media: renderIJT, captions: renderIJT, ijt: renderIJT, upload: renderUpload, website: renderWebsite, coverage: renderCoverage, finance: renderFinance, alumni: renderAlumni, expense: renderExpense, contacts: renderContacts, messages: renderMessages }[sub] || renderHome)();
    }
    if (r === '/login') return S.token ? (location.hash = '#/app') : renderLogin();
    if (r === '/join') return renderJoin();
    if (r === '/install') return renderInstall();
    renderLanding();
    const sec = r.replace('/', '');
    if (sec) { const el = document.getElementById(sec); if (el) setTimeout(() => el.scrollIntoView(), 30); }
  }

  // ---------- public site ----------
  function nav(active) {
    const links = [['#/about', 'About'], ['#/latest', 'Latest'], ['#/programs', 'Programs'], ['#/activities', 'Events'], ['#/join', 'Join'], ['#/install', 'Get the App']];
    return `<nav class="nav"><div class="wrap">
      <a class="brand" href="#/"><img src="jamiat.png" alt=""><span>Jamiat <b>UET</b></span></a>
      <div class="nav-links" id="navLinks">${links.map(([h, t]) => `<a href="${h}" class="${active === h ? 'on' : ''}">${t}</a>`).join('')}
        <a href="#/login">${S.token ? 'Open Dashboard' : 'Member Login'}</a></div>
      <a class="btn btn-blue btn-sm btn-login" href="#/join">Join Now</a>
      <button class="menu-btn" id="menuBtn" aria-label="Menu">${I.menu}</button>
    </div></nav>`;
  }
  function bindNav() { const b = document.getElementById('menuBtn'); if (b) b.onclick = () => document.getElementById('navLinks').classList.toggle('open'); }
  function socials() {
    const c = cfg();
    return `<div class="socials">
      <a class="social" href="${esc(c.instagram || 'https://www.instagram.com/jamiatuet')}" target="_blank" rel="noopener">${I.ig} @jamiatuet</a>
      <a class="social" href="${esc(c.facebook || 'https://www.facebook.com/UETJamiatOfficial')}" target="_blank" rel="noopener">${I.fb} /UETJamiatOfficial</a>
    </div>`;
  }
  function footer() {
    return `<footer class="site"><div class="wrap">
      <a class="brand" href="#/"><img src="jamiat.png" alt=""><span>Islami Jamiat Talaba · UET Lahore</span></a>
      ${socials()}
      <div class="copy">© ${new Date().getFullYear()} Islami Jamiat Talaba, UET Lahore · <span class="hash">#JamiatHaiNa</span></div>
    </div></footer>`;
  }

  function renderLanding() {
    const acts = (S.site.activities || []);
    const gal = (S.site.gallery || []);
    $app.innerHTML = `${nav('')}
    <header class="hero"><div class="wrap">
      <img class="logo" src="jamiat.png" alt="Islami Jamiat Talaba">
      <div class="pill">Membership <i>Now Open</i></div>
      <h1>Join <em>Jamiat</em> UET</h1>
      <div class="tagline">Why go it alone? <b>Jamiat is here.</b></div>
      <p class="lead">Islami Jamiat Talaba, UET Lahore brings students together through faith, learning and service — from Dars-e-Quran and study circles to trips, sports and standing up for student rights.</p>
      <div class="cta"><a class="btn btn-blue" href="#/join">Apply for Membership</a><a class="btn btn-ghost" href="#/install">${I.download} Get the App</a></div>
      <div class="pillars-line">Dawat · Tanzeem · Tarbiyat <b>& Student Rights</b></div>
      ${socials()}
    </div></header>

    <section class="block" id="about"><div class="wrap about">
      <div>
        <div class="eyebrow">Who we are</div>
        <h2 class="h2">A student movement built on purpose</h2>
        <p class="sub">Islami Jamiat Talaba works to bring students together for the pleasure of Allah — inviting them to Islam, organising them, and building their character and leadership. Alongside this, we work to resolve students' problems and to improve the education system.</p>
        <div class="grid g2" style="margin-top:22px">
          ${pillar(I.megaphone, 'Dawat', 'Invitation', 'Inviting students to Islam with wisdom and good character.')}
          ${pillar(I.sitemap, 'Tanzeem', 'Organisation', 'An organised network across every department and zone of UET.')}
          ${pillar(I.star, 'Tarbiyat', 'Development', 'Building character, knowledge and leadership for life.')}
          ${pillar(I.shield, 'Student Rights', 'Advocacy', 'Raising and resolving the real issues students face on campus.')}
        </div>
      </div>
      <div class="mission">
        <div class="eyebrow" style="color:var(--sky)">Our mission</div>
        <q>To bring students together for the pleasure of Allah through Dawat, Tanzeem and Tarbiyat — and to work for a better education system.</q>
        <p>Islami Jamiat Talaba · UET Lahore</p>
      </div>
    </div></section>

    ${feedSection()}

    <section class="block dark" id="programs"><div class="wrap">
      <div class="eyebrow" style="color:var(--sky)">What we do</div>
      <h2 class="h2">Programs for every student</h2>
      <p class="sub">There is a place for everyone at Jamiat UET — whatever your department, year or interests.</p>
      <div class="grid g3" style="margin-top:26px">
        ${prog(I.book, 'Dars-e-Quran', 'Regular sessions to understand the Quran and connect its guidance to student life.')}
        ${prog(I.circle, 'Study Circles', 'Small-group discussions on Islam, society and self-development.')}
        ${prog(I.trip, 'Trips & Gatherings', 'Trips, ijtimaat and get-togethers that turn classmates into lifelong friends.')}
        ${prog(I.ball, 'Sports', 'Tournaments and sports activities that keep campus life active and healthy.')}
        ${prog(I.shield, 'Student Support', 'Help with academic and administrative issues, and a voice for student rights.')}
        ${prog(I.star, 'Events & Festivals', 'Flagship events such as Nuqta-e-Aghaz that bring the whole university together.')}
      </div>
    </div></section>

    ${acts.length ? `<section class="block" id="activities"><div class="wrap">
      <div class="eyebrow">Events</div>
      <h2 class="h2">Our events</h2>
      <div class="grid g3" style="margin-top:22px">${acts.map(actCard).join('')}</div>
    </div></section>` : '<span id="activities"></span>'}

    ${gal.length ? `<section class="block" id="gallery" style="padding-top:${acts.length ? 0 : 72}px"><div class="wrap">
      <div class="eyebrow">Gallery</div>
      <h2 class="h2">Moments from campus</h2>
      <div class="gallery" style="margin-top:22px">${gal.map((g, i) => `<figure data-g="${i}"><img loading="lazy" src="${esc(imgUrl(g.imageurl))}" alt="${esc(g.caption || 'Jamiat UET')}">${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div>
    </div></section>` : ''}

    <section class="block" style="padding-top:0"><div class="wrap">
      <div class="join-band"><div><h3>Ready to join?</h3><p>The membership form takes about 2 minutes. Our team will reach out to you on WhatsApp within 48 hours.</p></div>
      <a class="btn btn-yellow" href="#/join">Apply Now</a></div>
    </div></section>

    <section class="block faq" style="padding-top:0"><div class="wrap" style="max-width:820px">
      <div class="eyebrow">FAQ</div>
      <h2 class="h2">Frequently asked questions</h2>
      <details><summary>Who can join Jamiat UET?</summary><p>Any student of UET Lahore, including the KSK campus, can apply through the membership form.</p></details>
      <details><summary>What happens after I apply?</summary><p>Your form goes straight to the team responsible for your department. They will contact you on WhatsApp within 48 hours.</p></details>
      <details><summary>Is my information kept private?</summary><p>Yes. Your details are only seen by the Jamiat UET membership team and are not shared with anyone else.</p></details>
      <details><summary>How much time do I need to give?</summary><p>As much as you can. You choose how you would like to contribute and how much time you can give each week.</p></details>
    </div></section>
    <div class="strip"></div>
    ${footer()}`;
    bindNav();
    document.querySelectorAll('[data-fpg]').forEach(b => b.onclick = () => { S.feedPage = b.dataset.fpg; const y = window.scrollY; renderLanding(); window.scrollTo(0, y); });
    document.querySelectorAll('[data-g]').forEach(f => f.onclick = () => {
      const g = gal[+f.dataset.g]; const lb = document.createElement('div'); lb.className = 'lightbox';
      lb.innerHTML = `<img src="${esc(imgUrl(g.imageurl))}" alt="">`; lb.onclick = () => lb.remove(); document.body.appendChild(lb);
    });
  }
  const pillar = (ic, t, s, p) => `<div class="card pillar"><div class="ic">${ic}</div><h3>${t}</h3><small>${s}</small><p>${p}</p></div>`;
  const prog = (ic, t, p) => `<div class="prog"><div class="ic">${ic}</div><h3>${t}</h3><p>${p}</p></div>`;
  function actCard(a) {
    const img = a.imageurl ? `<img src="${esc(imgUrl(a.imageurl))}" alt="" loading="lazy" class="${/logo/i.test(a.imageurl) ? 'contain' : ''}">` : `<img src="jamiat.png" alt="" class="contain">`;
    return `<article class="card act"><div class="img">${img}</div><div class="body">
      ${a.date ? `<div class="date">${esc(a.date)}</div>` : ''}<h3>${esc(a.title)}</h3><p>${esc(a.description || '')}</p>
      ${a.link ? `<a class="more" href="${esc(a.link)}" target="_blank" rel="noopener">Learn more →</a>` : ''}</div></article>`;
  }

  function renderJoin() {
    $app.innerHTML = `${nav('#/join')}
    <header class="page-head"><div class="wrap">
      <div class="pill">Membership <i>Now Open</i></div>
      <h1 style="margin-top:12px">Join <em>Jamiat</em> UET</h1>
      <p>Fill in the form below — it takes about 2 minutes. Your details go directly to the team responsible for your department.</p>
    </div></header>
    <div class="wrap join-layout">
      <div class="form-frame"><iframe src="${FORM_URL}?embedded=true" title="Jamiat UET Membership Form" loading="lazy">Loading…</iframe></div>
      <aside class="side">
        <div class="card"><h4>What happens next</h4><ol class="steps">
          <li><b>Submit the form.</b> Enter your name, WhatsApp number and registration number.</li>
          <li><b>We assign you to your zone.</b> Your department's team is notified straight away.</li>
          <li><b>We get in touch.</b> Expect a WhatsApp message within 48 hours.</li>
        </ol></div>
        <div class="card"><h4>Trouble with the form?</h4><p style="color:var(--muted);font-size:14px;line-height:1.6;margin-bottom:12px">Open it in a new tab instead.</p>
          <a class="btn btn-navy btn-block" href="${FORM_URL}" target="_blank" rel="noopener">${I.ext} Open form</a></div>
        <div class="card"><h4>Follow us</h4>${socials()}</div>
      </aside>
    </div>
    <div class="strip"></div>${footer()}`;
    bindNav();
  }

  function renderInstall() {
    const apk = cfg().apkUrl;
    $app.innerHTML = `${nav('#/install')}
    <header class="page-head"><div class="wrap">
      <h1>Get the <em>App</em></h1>
      <p>Install the Jamiat UET app on your phone for quick access and instant notifications. The app always stays up to date automatically.</p>
    </div></header>
    <div class="wrap install-grid">
      <div class="card"><h3>${I.android} Android ${apk ? '<span class="tag">Recommended</span>' : ''}</h3>
        <p class="inote">${apk ? 'Download the APK and open it to install. If asked, allow installing apps from this source.' : 'Open this page in Chrome and tap the button below, or use the Chrome menu (⋮) → <b>Install app</b>.'}</p>
        ${apk ? `<a class="btn btn-blue btn-block" href="${esc(apk)}">${I.download} Download APK</a>` : ''}
        <button class="btn ${apk ? 'btn-navy' : 'btn-blue'} btn-block hidden" id="pwaBtn" style="margin-top:10px">${I.download} Install from browser</button>
      </div>
      <div class="card"><h3>${I.apple} iPhone</h3>
        <p class="inote">Install directly from Safari:</p>
        <ol class="steps"><li>Open this website in <b>Safari</b>.</li><li>Tap the <b>Share</b> button.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>
      </div>
      <div class="card"><h3>${I.monitor} Computer</h3>
        <p class="inote">In Chrome or Edge, click the install icon in the address bar, or open the browser menu and choose <b>Install Jamiat UET</b>.</p>
        <a class="btn btn-navy btn-block" href="#/login">Member Login</a>
      </div>
    </div>
    <div class="strip"></div>${footer()}`;
    bindNav();
    const b = document.getElementById('pwaBtn');
    if (installEvt) b.classList.remove('hidden');
    b.onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; b.classList.add('hidden'); };
  }

  // ---------- login ----------
  function renderLogin() {
    $app.innerHTML = `
    <div class="login-wrap"><form class="login-card" id="lf" autocomplete="on">
      <img class="logo" src="jamiat.png" alt="">
      <h2>Member Login</h2>
      <div class="subt">Jamiat UET · Office bearers only</div>
      <div class="field"><label>Username</label><input class="input" name="u" autocapitalize="none" autocomplete="username" required></div>
      <div class="field"><label>Password</label><input class="input" name="p" type="password" autocomplete="current-password" required></div>
      <div class="err" id="le"></div>
      <button class="btn btn-navy btn-block" id="lb">Sign in</button>
      <button type="button" class="linkbtn" id="fp" style="display:block;margin:14px auto 0">Forgot password?</button>
      <a class="back-link" href="#/">← Back to website</a>
    </form></div>`;
    document.getElementById('lf').onsubmit = async e => {
      e.preventDefault();
      const b = document.getElementById('lb'), er = document.getElementById('le');
      b.disabled = true; b.textContent = 'Signing in…'; er.textContent = '';
      try {
        const j = await api('login', { username: e.target.u.value, password: e.target.p.value });
        S.token = j.token; S.user = j.user;
        localStorage.setItem('uj_token', S.token); localStorage.setItem('uj_user', JSON.stringify(S.user));
        pushLogin();
        location.hash = '#/app';
      } catch (err) { er.textContent = err.message; b.disabled = false; b.textContent = 'Sign in'; }
    };
    document.getElementById('fp').onclick = () => {
      const s = sheet(`<h3>Reset your password</h3><div class="subt">Enter your username or email. If your account has an email address, a new password will be sent to it. Otherwise, ask Nazim-e-Jamia or your Nazim Zone to reset it.</div>
        <div class="field"><label>Username or email</label><input class="input" id="fpi" autocapitalize="none"></div><button class="btn btn-navy btn-block" id="fps">Send new password</button>`);
      s.querySelector('#fps').onclick = async () => { const b = s.querySelector('#fps'); b.disabled = true; try { const j = await api('forgotPassword', { identifier: s.querySelector('#fpi').value }); s.remove(); toast(j.message || 'Done'); } catch (e) { toast(e.message); b.disabled = false; } };
    };
  }
  function logout(silent) {
    if (!silent) api('logout').catch(() => { });
    cclear(); S.token = ''; S.user = null; localStorage.removeItem('uj_token'); localStorage.removeItem('uj_user');
    if (window.OneSignalDeferred) OneSignalDeferred.push(async O => { try { await O.logout(); } catch (e) { } });
    location.hash = '#/login';
  }

  // ---------- app shell ----------
  function shell(title, sub, body, back) {
    $app.innerHTML = `
    <div class="appbar">
      ${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${I.back}</a>` : '<img class="av" src="jamiat.png" alt="">'}
      <div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>
      <button class="icon-btn" id="rfBtn" aria-label="Refresh">${I.refresh}</button>
      <button class="icon-btn" id="menuBtn2" aria-label="Account">${I.user}</button>
    </div>
    <main class="main">${body}</main>`;
    document.getElementById('menuBtn2').onclick = openAccountSheet;
    document.getElementById('rfBtn').onclick = () => { toast('Getting the latest data…'); hardRefresh(); };
    if (Object.keys(BG).length) busy(true);
  }
  async function fetchList() {
    const j = await api('list');
    S.items = j.items || []; S.statuses = j.statuses || []; S.lateHours = j.lateHours || 48;
  }
  const roleText = () => isAdmin() ? 'Nazim-e-Jamia' : S.user.role === 'zone' ? 'Nazim — ' + (S.user.zone || '') : ((S.user.perms || []).join() === 'media' ? 'Media team' : ((S.user.depts || []).join(', ') || S.user.zone || '') + ((S.user.perms || []).indexOf('media') >= 0 ? ' · Media' : ''));

  async function renderHome() {
    const u = S.user || {}, r0 = route();
    shell('Jamiat UET', u.name === roleText() ? roleText() : (u.name + ' · ' + roleText()), '<div class="spinner"></div>');
    try { if (hasPerm('requests')) await fetchList(); } catch (e) { toast(e.message); }
    try { S.unread = (await api('inbox')).unread || 0; } catch (e) { S.unread = 0; }
    if (r0 !== route()) return;
    const fresh = S.items.filter(a => a.status === NEW).length, tzN = S.items.filter(isTz).length;
    const late = S.items.filter(isLate).length;
    const showPush = cfg().oneSignalAppId && !pushEnabled();
    document.querySelector('.main').innerHTML = `
      <div class="greet">Assalam-o-Alaikum, ${esc(u.name || '')}</div>
      <div class="greet-sub">${esc(roleText())}</div>
      ${showPush ? `<div class="notice">Turn on notifications to be alerted when someone applies. <button class="linkbtn" id="pushBtn">Enable notifications</button></div>` : ''}
      <div class="tiles">
        <a class="tile" href="#/app/messages"><div class="ic" style="background:#e7f6fd;color:var(--blue)">${I.megaphone}</div>${S.unread ? `<span class="badge">${S.unread}</span>` : ''}<div><b>Messages</b><small>${S.unread ? S.unread + ' unread' : 'Notices & discussions'}</small></div></a>
        ${hasPerm('requests') ? `<a class="tile" href="#/app/joining"><div class="ic">${I.inbox}</div>${fresh ? `<span class="badge">${fresh}</span>` : ''}<div><b>Membership Requests</b><small>${late ? late + ' overdue · ' : ''}${S.items.length} forms · ${tzN} in Tanzeem</small></div></a>` : ''}
        ${hasPerm('tanzeem') ? `<a class="tile" href="#/app/tanzeem"><div class="ic" style="background:#eaf6ef;color:var(--green)">${I.users}</div><div><b>Tanzeem</b><small>Arkan · Umeedwaran · Rufaqa · Karkunan</small></div></a>` : ''}
        ${isAdmin() || hasPerm('requests') ? `<a class="tile" href="#/app/events"><div class="ic" style="background:#fff5dc;color:var(--amber)">${I.star}</div><div><b>Events</b><small>Participants, contact & Tanzeem</small></div></a>` : ''}
        ${hasPerm('finance') || isAdmin() ? `<a class="tile" href="#/app/alumni"><div class="ic" style="background:#eef0fb;color:#4a55a2">${I.users}</div><div><b>Alumni</b><small>Sabiqeen — filters, contact, ayanat</small></div></a>` : ''}
        ${hasPerm('finance') ? `<a class="tile" href="#/app/finance"><div class="ic" style="background:#eaf6ef;color:var(--green)">${I.wallet}</div><div><b>Finance</b><small>Ayanat, expenses, events</small></div></a>` : ''}
        <a class="tile" href="#/app/expense"><div class="ic" style="background:#fdeef0;color:var(--red)">${I.plus}</div><div><b>Add Expense</b><small>Spent for Jamiat? Add the bill</small></div></a>
        ${isAdmin() ? `
        <a class="tile" href="#/app/progress"><div class="ic" style="background:#fdeef0;color:var(--red)">${I.chart}</div><div><b>Progress</b><small>Zone by zone</small></div></a>
        <a class="tile" href="#/app/report"><div class="ic" style="background:#e7f6fd;color:var(--blue)">${I.file}</div><div><b>Monthly Report</b><small>Jaiza-e-Karkardagi</small></div></a>
        <a class="tile" href="#/app/accounts"><div class="ic" style="background:#e7f6fd;color:var(--ink-3)">${I.key}</div><div><b>Accounts</b><small>Users, roles & access</small></div></a>
        <a class="tile" href="#/app/structure"><div class="ic" style="background:#fff5dc;color:var(--amber)">${I.sitemap}</div><div><b>Our Structure</b><small>Hierarchy & where we are</small></div></a>` : ''}
      </div>
      ${hasPerm('media') ? `<h3 class="h-sec">Media</h3><div class="tiles">
        <a class="tile" href="#/app/ijt"><div class="ic" style="background:#f2edfb;color:#5b3fb0">${I.media}</div><div><b>IJT Pakistan Posts</b><small>Their posts with our captions</small></div></a>
        <a class="tile" href="#/app/upload"><div class="ic" style="background:#e7f6fd;color:var(--blue)">${I.send}</div><div><b>Upload a Post</b><small>Post / reel → our pages</small></div></a>
        <a class="tile" href="#/app/website"><div class="ic" style="background:#eaf6ef;color:var(--green)">${I.ext}</div><div><b>Website Posts</b><small>What shows on our website</small></div></a>
        <a class="tile" href="#/app/coverage"><div class="ic" style="background:#fff5dc;color:var(--amber)">${I.megaphone}</div><div><b>Coverage Requests</b><small>Programs to cover</small></div></a>
      </div>` : ''}`;
    const pb = document.getElementById('pushBtn'); if (pb) pb.onclick = askPush;
    prefetch();
  }
  // Home khulte hi baqi pages ka data peeche se le aao, taake woh pages foran khulein
  let PF = 0;
  function prefetch() {
    if (window.MOCK_API || Date.now() - PF < 4 * 60000) return; PF = Date.now();
    const jobs = [['meta']];
    if (hasPerm('tanzeem')) jobs.push(['members']);
    if (isAdmin() || hasPerm('requests')) jobs.push(['events'], ['eventPeople']);
    if (hasPerm('finance') || isAdmin()) jobs.push(['finance']);
    jobs.reduce((pr, [a]) => pr.then(() => api(a).catch(() => { })), new Promise(r => setTimeout(r, 400)));
  }

  // ---------- requests list ----------
  async function renderJoining() {
    shell('Membership Requests', isAdmin() ? 'All zones' : S.user.zone, '<div class="spinner"></div>', '#/app');
    try { await Promise.all([fetchList(), loadMeta()]); } catch (e) { toast(e.message); }
    drawJoining();
  }
  const FILTERS = [['all', 'All'], ['tz', 'In Tanzeem'], ['new', 'Not responded'], ['late', 'Overdue'], ['Contacted', 'Contacted'], ['Meeting done', 'Meeting done'], ['Added to group', 'Added to group'], ['No response', 'No response'], ['Not interested', 'Not interested'], ['Wrong number', 'Wrong number']];
  function applyFilters(list) {
    return list.filter(a => {
      if (!inSection(a)) return false;
      if (S.section === 'zones' && S.zoneFilter !== 'all' && a.zone !== S.zoneFilter) return false;
      if (S.filter === 'tz' && !isTz(a)) return false;
      if (S.filter === 'new' && a.status !== NEW) return false;
      if (S.filter === 'late' && !isLate(a)) return false;
      if (!['all', 'new', 'late', 'tz'].includes(S.filter) && a.status !== S.filter) return false;
      if (S.q) { const q = S.q.toLowerCase(); if (![a.name, a.phone, a.reg, a.dept].join(' ').toLowerCase().includes(q)) return false; }
      return true;
    });
  }
  function count(key) {
    const base = S.items.filter(a => inSection(a) && (S.section !== 'zones' || S.zoneFilter === 'all' || a.zone === S.zoneFilter));
    if (key === 'all') return base.length;
    if (key === 'tz') return base.filter(isTz).length;
    if (key === 'new') return base.filter(a => a.status === NEW).length;
    if (key === 'late') return base.filter(isLate).length;
    return base.filter(a => a.status === key).length;
  }
  function drawJoining() {
    const zones = realZones().filter(z => S.items.some(a => a.zone === z));
    const list = applyFilters(S.items);
    const cnt = sec => S.items.filter(a => sectionOf(a) === sec).length;
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar">
        <div class="search">${I.search}<input class="input" id="q" placeholder="Search name, phone or reg. no." value="${esc(S.q)}"></div>
        <button class="icon-btn" style="background:#fff;color:var(--ink-1);box-shadow:var(--shadow);width:46px;height:46px" id="rf" aria-label="Refresh">${I.refresh}</button>
      </div>
      ${isAdmin() ? `<div class="seg">${[['zones', 'Zones'], ['others', 'Others']].map(([k, l]) => `<button class="${S.section === k ? 'on' : ''}" data-sec="${k}">${l}<span>${cnt(k)}</span></button>`).join('')}</div>
      ${S.section === 'others' ? '<div class="notice">Applicants from other campuses, or whose department could not be identified from the registration number. Move them to a zone or remove them.</div>' : ''}` : ''}
      ${isAdmin() && S.section === 'zones' && zones.length > 1 ? `<div class="chips">${['all', ...zones].map(z => `<button class="chip ${S.zoneFilter === z ? 'on' : ''}" data-z="${esc(z)}">${z === 'all' ? 'All zones' : esc(z)}</button>`).join('')}</div>` : ''}
      <div class="kpis k3">${[['all', 'Forms received', 'blue'], ['tz', 'Added to Tanzeem', 'green'], ['new', 'No response yet', 'red']].map(([k, l, c]) => `<button class="kpi ${c} ${S.filter === k ? 'sel' : ''}" data-f="${k}"><b>${count(k)}</b><span>${l}</span></button>`).join('')}</div>
      <div class="chips">${FILTERS.map(([k, l]) => { const n = count(k); return (n || ['all', 'new', 'tz'].includes(k)) ? `<button class="chip ${S.filter === k ? 'on' : ''}" data-f="${esc(k)}">${l}<span class="n">${n}</span></button>` : ''; }).join('')}</div>
      <div class="list">${list.length ? list.map(card).join('') : `<div class="empty">${I.inbox}<div>No requests match this filter</div></div>`}</div>`;
    main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.filter = b.dataset.f; drawJoining(); });
    main.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { S.zoneFilter = b.dataset.z; drawJoining(); });
    main.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { S.section = b.dataset.sec; S.filter = 'all'; drawJoining(); });
    bindCards(main);
    const q = document.getElementById('q');
    q.oninput = () => { S.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; drawJoining(); const n = document.getElementById('q'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
    document.getElementById('rf').onclick = renderJoining;
  }
  function sectionOf(a) { return a.zone === 'Others' ? 'others' : 'zones'; }
  function inSection(a) { return !isAdmin() || sectionOf(a) === S.section; }
  function bindCards(root) {
    root.querySelectorAll('[data-upd]').forEach(b => b.onclick = () => openUpdate(b.dataset.upd));
    root.querySelectorAll('[data-move]').forEach(b => b.onclick = () => openMove(b.dataset.move));
    root.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => removeReq(b.dataset.rm));
    root.querySelectorAll('[data-merge]').forEach(b => b.onclick = () => mergeApp(b.dataset.merge, b.dataset.mid));
    root.querySelectorAll('[data-nsame]').forEach(b => b.onclick = async () => { b.disabled = true; try { await api('notSame', { id: b.dataset.nsame, memberId: b.dataset.mid }); const a = S.items.find(x => x.id === b.dataset.nsame); if (a) delete a.possible; toast('Okay — marked as a new person'); drawJoining(); } catch (e) { toast(e.message); b.disabled = false; } });
    root.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { if (!e.target.closest('a,button')) openUpdate(b.dataset.open); });
  }
  const viaTags = v => (v && v.length) ? `<div class="tags via">${v.map(x => `<span>${I.star} ${esc(String(x.e).replace(/\s*20\d\d\s*/, ' ').replace(/Engineers? Leadership Camp/i, 'ELC').trim())} · ${esc(x.l)}</span>`).join('')}</div>` : '';
  async function mergeApp(id, mid) {
    const a = S.items.find(x => x.id === id);
    try { const j = await api('mergeApp', { id, memberId: mid }); toast('Linked to ' + j.name + ' (' + j.level + ') — moved to Tanzeem'); if (a) Object.assign(a, { status: 'Already in Tanzeem', member: { id: mid, level: j.level, name: j.name } }); drawJoining(); } catch (e) { toast(e.message); }
  }
  function card(a) {
    if (isTz(a)) { const lv = (a.member || {}).level; return `<div class="frow tzrow"><span class="av ${LEVEL_CLASS[lv] || ''}">${esc(initials(a.name))}</span>
      <span class="tx"><b>${esc(a.name || 'Name not provided')}</b><small>${esc(a.reg || 'Reg. no. —')}${isAdmin() && a.zone ? ' · ' + esc(a.zone) : ''}</small></span>
      <span class="lvtag ${LEVEL_CLASS[lv] || ''}">${esc(LV_SHORT[lv] || 'IN TANZEEM')}</span></div>`; }
    const late = isLate(a);
    const pill = late ? `<span class="status st-late">Overdue · ${esc(ago(a.timestamp))}</span>` : `<span class="status ${stClass(a.status)}">${esc(a.status)}</span>`;
    return `<div class="acard ${late ? 'late' : ''}" data-open="${esc(a.id)}">
      <div class="row1"><div class="avatar">${esc(initials(a.name))}</div>
        <div class="who"><b>${esc(a.name || 'Name not provided')}</b><span class="regs">${esc(a.reg || 'Reg. no. —')}</span></div>${pill}</div>
      <div class="meta"><span>Applied: <i>${esc(ago(a.timestamp))}</i></span>${a.updatedBy ? `<span>Updated by: <i>${esc(a.updatedBy)}</i></span>` : ''}${a.assignedTo ? `<span>Assigned to: <i>${esc(a.assignedTo)}</i></span>` : ''}</div>
      ${viaTags(a.via)}
      ${a.possible && hasPerm('tanzeem') ? `<div class="pmatch"><div>Possible match in Tanzeem: <b>${esc(a.possible.name)}</b> (${esc(a.possible.level)}${a.possible.dept ? ', ' + esc(a.possible.dept) : ''}${a.possible.phone ? ', ' + esc(a.possible.phone) : ''})</div><div class="pmb"><button class="btn btn-sm" data-merge="${esc(a.id)}" data-mid="${esc(a.possible.id)}">${I.check} Same person</button><button class="btn btn-sm pno" data-nsame="${esc(a.id)}" data-mid="${esc(a.possible.id)}">✕ Not him — new person</button></div></div>` : ''}
      ${a.dupes ? `<div class="hint dup">Filled the form ${a.dupes + 1} times — shown once</div>` : ''}
      ${a.note ? `<div class="inote">${esc(a.note)}</div>` : ''}
      <div class="actions">
        ${a.phone ? `<a class="btn btn-call ib" aria-label="Call" href="tel:${esc(a.phone)}">${I.phone}<span class="bl">Call</span></a><a class="btn btn-wa ib" aria-label="WhatsApp" href="${waLink(a.phone)}" target="_blank" rel="noopener">${I.wa}<span class="bl">WhatsApp</span></a>${svBtn(a)}` : ''}
        <button class="btn btn-upd" data-upd="${esc(a.id)}">${I.check} Update</button>
      </div>
      ${isAdmin() && (sectionOf(a) !== 'zones' || a.zone === 'Girls') ? `<div class="actions"><button class="btn btn-move" data-move="${esc(a.id)}">${I.sitemap} Move to zone</button><button class="btn btn-rm" data-rm="${esc(a.id)}">${I.trash} Remove</button></div>` : ''}</div>`;
  }

  // ---------- sheets ----------
  function sheet(html) {
    const s = document.createElement('div'); s.className = 'scrim';
    s.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
    s.onclick = e => { if (e.target === s) s.remove(); };
    document.body.appendChild(s); return s;
  }
  // Google Form ka jawab mobile pe saaf: chhote label, chhoti cheezein 2 column, kai jawab chips
  const FQ = [[/full\s*name|^name$/i, 'Name', 1], [/whats\s*app|phone|mobile|contact/i, 'WhatsApp', 2], [/registration|reg\.?\s*no|roll/i, 'Reg. no.', 3], [/campus/i, 'Campus', 4], [/residen|hostel/i, 'Residency', 5], [/home\s*town|city/i, 'Hometown', 6], [/gender/i, 'Gender', 7], [/e-?mail/i, 'Email', 8], [/instagram|follow/i, 'Instagram follow', 9],
    [/aap kya chahte|maqsad/i, 'Kya chahte hain', 20], [/contribute/i, 'Contribute kaise', 21], [/sawal|confusion|question/i, 'Sawal / confusion', 22]];
  function formView(fd) {
    const rows = Object.keys(fd || {}).map(k => { const v = String(fd[k] == null ? '' : fd[k]).trim(); if (!v) return null; const m = FQ.find(q => q[0].test(k)); return { label: m ? m[1] : k, order: m ? m[2] : 50, v }; }).filter(Boolean).sort((a, b) => a.order - b.order);
    if (!rows.length) return '';
    const short = rows.filter(r => r.order < 20 && r.v.length <= 32), long = rows.filter(r => !short.includes(r));
    const val = r => r.v.includes(',') && r.order === 21 ? `<div class="fchips">${r.v.split(/\s*,\s*/).filter(Boolean).map(x => `<i>${esc(x)}</i>`).join('')}</div>` : `<b>${esc(r.v)}</b>`;
    return `<div class="fgrid">${short.map(r => `<div class="fr"><span>${esc(r.label)}</span><b>${esc(r.v)}</b></div>`).join('')}</div>${long.map(r => `<div class="fr wide"><span>${esc(r.label)}</span>${val(r)}</div>`).join('')}`;
  }
  function openUpdate(id) {
    const a = S.items.find(x => x.id === id); if (!a) return;
    let chosen = a.status;
    const fd = a.formData || {};
    const extra = formView(fd);
    const s = sheet(`
      <h3>${esc(a.name || 'Applicant')}</h3>
      <div class="subt">${esc(a.dept || a.code || '')} · ${esc(a.reg || '')} · ${esc(a.phone || '')}</div>
      ${extra ? `<details class="fresp" open><summary>${I.file} Form response <small>tap to hide</small></summary>${extra}</details>` : ''}
      <div class="fixbox"><div class="fixh">Details <small>— fix if entered wrong in the form</small></div>
        <div class="field"><label>Name</label><input class="input" id="uname" value="${esc(a.name || '')}"></div>
        <div class="two"><div class="field"><label>Phone</label><input class="input" id="uph" inputmode="tel" value="${esc(a.phone || '')}" placeholder="03xx xxxxxxx"></div>
          <div class="field"><label>Reg. no.</label><input class="input" id="ureg" value="${esc(a.reg || '')}" placeholder="2025-CS-12"></div></div></div>
      <div class="field"><label>Status</label><div class="opts">${S.statuses.map(st => `<button class="opt ${st === chosen ? 'on' : ''}" data-st="${esc(st)}">${esc(st)}</button>`).join('')}</div></div>
      ${isAdmin() ? `<div class="field"><label>Zone</label><select class="input" id="uz">${zoneOrder().map(z => `<option ${z === a.zone ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>Assigned to</label><input class="input" id="ua" value="${esc(a.assignedTo || '')}" placeholder="e.g. Ali Zain"></div>
      <div class="field"><label>Notes</label><textarea class="input" id="un" placeholder="What was discussed?">${esc(a.note || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="us">Save</button>
      <button class="btn btn-block btn-rm" id="ufake" style="margin-top:10px">${I.trash} Fake / wrong form — delete</button>
      ${hasPerm('tanzeem') ? `<button class="btn btn-block" style="background:var(--green-soft);color:var(--green);margin-top:10px" id="toTz">${I.users} Add to Tanzeem as Karkun</button>` : ''}`);
    const toTz = s.querySelector('#toTz'); if (toTz) toTz.onclick = async () => {
      toTz.disabled = true;
      const ed = { name: s.querySelector('#uname').value, phone: s.querySelector('#uph').value, reg: s.querySelector('#ureg').value };
      if (ed.name !== (a.name || '') || ed.phone !== (a.phone || '') || ed.reg !== (a.reg || '')) { try { await api('update', Object.assign({ id, status: chosen, note: s.querySelector('#un').value, assignedTo: s.querySelector('#ua').value }, ed)); Object.assign(a, ed); } catch (e) { toast(e.message); toTz.disabled = false; return; } }
      try { await api('fromApplication', { id }); toast('Added to Tanzeem as Karkun'); Object.assign(a, { status: 'Already in Tanzeem', member: { level: 'Karkun', name: a.name } }); s.remove(); drawJoining(); } catch (e) { toast(e.message); toTz.disabled = false; }
    };
    s.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { chosen = b.dataset.st; s.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelector('#ufake').onclick = async () => {
      if (!window.confirm('Delete this form response (' + (a.name || 'no name') + ')? It will not show again.')) return;
      try { await api('remove', { id, reason: 'Fake / wrong form' }); S.items = S.items.filter(x => x.id !== id); s.remove(); toast('Deleted'); drawJoining(); } catch (e) { toast(e.message); }
    };
    s.querySelector('#us').onclick = async () => {
      const btn = s.querySelector('#us'); btn.disabled = true; btn.textContent = 'Saving…';
      const body = { id, status: chosen, note: s.querySelector('#un').value, assignedTo: s.querySelector('#ua').value, name: s.querySelector('#uname').value, phone: s.querySelector('#uph').value, reg: s.querySelector('#ureg').value };
      const uz = s.querySelector('#uz'); if (uz) body.zone = uz.value;
      try {
        const r = await api('update', body);
        Object.assign(a, { status: r.linked ? 'Already in Tanzeem' : chosen, note: body.note, assignedTo: body.assignedTo, updatedBy: S.user.name, zone: r.zone || body.zone || a.zone, name: body.name || a.name, phone: body.phone, reg: body.reg });
        if (r.linked) { fetchList().then(drawJoining).catch(() => { }); toast('Found in Tanzeem — linked'); }
        s.remove(); toast('Saved');
        if (/^\/app\/(dashboard|progress)/.test(route())) renderProgress(); else drawJoining();
      } catch (e) { toast(e.message); btn.disabled = false; btn.textContent = 'Save'; }
    };
  }
  function openAccountSheet() {
    const s = sheet(`<h3>${esc(S.user.name || 'Account')}</h3><div class="subt">Signed in as @${esc(S.user.username)} · ${esc(roleText())}</div>
      ${cfg().oneSignalAppId ? `<button class="btn btn-block" style="background:var(--blue-soft);color:var(--ink-1);margin-bottom:14px" id="pn">${I.bell} Enable notifications</button>` : ''}
      <div class="field"><label>Current password</label><input class="input" type="password" id="po" autocomplete="current-password"></div>
      <div class="field"><label>New password (at least 6 characters)</label><input class="input" type="password" id="pw" autocomplete="new-password"></div>
      <button class="btn btn-navy btn-block" id="ps">Change password</button>
      <button class="btn btn-rm btn-block" id="pout" style="margin-top:10px">${I.logout} Sign out</button>`);
    s.querySelector('#pout').onclick = () => { if (window.confirm('Sign out?')) { s.remove(); logout(); } };
    const pn = s.querySelector('#pn'); if (pn) pn.onclick = () => { s.remove(); askPush(); };
    s.querySelector('#ps').onclick = async () => {
      try { await api('changePassword', { oldPassword: s.querySelector('#po').value, newPassword: s.querySelector('#pw').value }); s.remove(); toast('Password changed'); }
      catch (e) { toast(e.message); }
    };
  }

  // ---------- admin dashboard ----------
  async function renderDashboard() {
    shell('Zone Dashboard', 'Nazim-e-Jamia', '<div class="spinner"></div>', '#/app');
    let stats = [];
    try { const j = await api('stats'); stats = j.stats || []; await fetchList(); } catch (e) { toast(e.message); }
    try { await loadMeta(); } catch (e) { }
    stats.sort((a, b) => zoneOrder().indexOf(a.zone) - zoneOrder().indexOf(b.zone));
    const T = stats.reduce((t, z) => { ['total', 'naya', 'late', 'contacted', 'joined'].forEach(k => t[k] += z[k]); return t; }, { total: 0, naya: 0, late: 0, contacted: 0, joined: 0 });
    const pct = T.total ? Math.round(T.contacted * 100 / T.total) : 0;
    const lateList = S.items.filter(isLate).slice(0, 8);
    document.querySelector('.main').innerHTML = `
      <div class="kpis">
        <div class="kpi blue"><b>${T.total}</b><span>Total requests</span></div>
        <div class="kpi"><b>${T.naya}</b><span>Awaiting contact</span></div>
        <div class="kpi red"><b>${T.late}</b><span>Overdue (${S.lateHours}h+)</span></div>
        <div class="kpi green"><b>${T.joined}</b><span>Met / added</span></div>
      </div>
      <div class="acard"><b style="font-size:14px">Contacted so far: ${pct}%</b><div class="progress"><i style="width:${pct}%"></i></div></div>
      <h3 class="h-sec">By zone</h3>
      <table class="zt"><tr><th>Zone</th><th>Total</th><th>Pending</th><th>Overdue</th><th>Contacted</th><th>Joined</th></tr>
        ${stats.map(z => `<tr><td>${esc(z.zone)}</td><td>${z.total}</td><td>${z.naya}</td><td class="${z.late ? 'red' : ''}">${z.late}</td><td>${z.contacted}</td><td>${z.joined}</td></tr>`).join('')}
        <tr class="tot"><td>Total</td><td>${T.total}</td><td>${T.naya}</td><td class="${T.late ? 'red' : ''}">${T.late}</td><td>${T.contacted}</td><td>${T.joined}</td></tr>
      </table>
      ${lateList.length ? `<h3 class="h-sec">Oldest uncontacted requests</h3><div class="list">${lateList.map(card).join('')}</div>` : ''}`;
    bindCards(document.querySelector('.main'));
  }

  // ---------- move / remove (Girls & Others) ----------
  function openMove(id) {
    const a = S.items.find(x => x.id === id); if (!a) return;
    const s = sheet(`<h3>Move ${esc(a.name || 'applicant')}</h3><div class="subt">${esc(a.reg || '')} · currently in ${esc(a.zone)}</div>
      <div class="opts">${zoneOrder().map(z => z === a.zone ? `<button class="opt on" disabled>${esc(z)} · now</button>` : `<button class="opt" data-to="${esc(z)}">${esc(z)}</button>`).join('')}</div>`);
    s.querySelectorAll('[data-to]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { await api('update', { id, status: a.status, note: a.note, assignedTo: a.assignedTo, zone: b.dataset.to }); a.zone = b.dataset.to; s.remove(); toast('Moved to ' + b.dataset.to); drawJoining(); }
      catch (e) { toast(e.message); b.disabled = false; }
    });
  }
  async function removeReq(id) {
    const a = S.items.find(x => x.id === id); if (!a) return;
    if (!window.confirm('Remove ' + (a.name || 'this request') + '? It will be hidden from everyone (it stays in the sheet with zone "Removed").')) return;
    try { await api('remove', { id }); S.items = S.items.filter(x => x.id !== id); toast('Removed'); drawJoining(); } catch (e) { toast(e.message); }
  }

  // ---------- accounts ----------
  let USERS = [];
  async function renderAccounts() {
    if (!canManageUsers()) { location.hash = '#/app'; return; }
    shell('Accounts', isAdmin() ? 'All users' : S.user.zone + ' team', '<div class="spinner"></div>', '#/app');
    try { const [j] = await Promise.all([api('users'), loadMeta()]); USERS = j.users || []; } catch (e) { toast(e.message); }
    drawAccounts();
  }
  function drawAccounts() {
    // every login belongs to one person; grouped by what that person can see
    const GL = { jamia: 'Nazim-e-Jamia', zone: 'Zone Nazims', dept: 'Department & hostel Nazims', media: 'Media team' };
    const groups = {};
    USERS.forEach(u => { const g = GL[accessOf(u)]; (groups[g] = groups[g] || []).push(u); });
    const order = Object.values(GL);
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar"><div class="greet" style="flex:1;margin:0">${USERS.length} account${USERS.length === 1 ? '' : 's'}</div>
        <button class="btn btn-blue" id="newUser">${I.plus} New account</button></div>
      <div class="notice">${isAdmin() ? 'Every login belongs to one person from Tanzeem. Choose the person, then what they can see.' : 'You can give app access to people of ' + esc(S.user.zone) + ' for their department or hostel.'}</div>
      ${order.filter(g => groups[g]).map(g => `<h3 class="h-sec">${esc(g)}</h3><div class="list">${groups[g].map(userCard).join('')}</div>`).join('')}`;
    document.getElementById('newUser').onclick = () => openUser(null);
    main.querySelectorAll('[data-user]').forEach(b => b.onclick = () => openUser(USERS.find(u => u.username === b.dataset.user)));
  }
  // access types: Jamia (everything) / Zone / Department or hostel / Media only — media can be added to Zone or Department
  const ACCESS = { jamia: 'Everything · Nazim-e-Jamia', zone: 'A whole zone · Nazim Zone', dept: 'Department / hostel', media: 'Media only' };
  const accessOf = u => u.role === 'admin' ? 'jamia' : u.role === 'zone' ? 'zone' : ((u.perms || []).indexOf('media') >= 0 && !(u.perms || []).some(p => p === 'requests' || p === 'tanzeem')) ? 'media' : 'dept';
  function userCard(u) {
    const t = accessOf(u), media = t !== 'jamia' && t !== 'media' && (u.perms || []).indexOf('media') >= 0;
    const scope = t === 'jamia' ? 'Sees everything' : t === 'zone' ? 'Sees the whole ' + u.zone : t === 'media' ? 'Media screens only' : (u.depts && u.depts.length ? u.depts.join(', ') : 'No department chosen');
    return `<div class="acard" ${u.canEdit ? `data-user="${esc(u.username)}" style="cursor:pointer"` : ''}>
      <div class="row1"><div class="avatar">${esc(initials(u.name || u.username))}</div>
        <div class="who"><b>${esc(u.member ? u.member.name : (u.name || u.username))}</b><span>@${esc(u.username)}${u.member ? ' · ' + esc(u.member.level) + (u.member.dept ? ' · ' + esc(u.member.dept) : '') : (u.role !== 'admin' ? ' · not linked to Tanzeem' : '')}</span></div>
        <span class="status ${u.active ? 'st-good' : 'st-late'}">${u.active ? esc(ACCESS[t].split(' · ')[0]) : 'Paused'}</span></div>
      <div class="meta"><span>${esc(scope)}${media ? ' · + Media' : ''}${t !== 'jamia' && (u.perms || []).indexOf('finance') >= 0 ? ' · + Finance' : ''}</span>${u.pendingPassword ? '<span><i>First-time password not yet used</i></span>' : ''}</div></div>`;
  }
  function openUser(u, pre) {
    const isNew = !u; u = u || Object.assign({ role: 'member', zone: isAdmin() ? realZones()[0] : S.user.zone, perms: ['requests', 'tanzeem'], depts: [], active: true }, pre || {});
    const self = !isNew && u.username === S.user.username;
    const types = isAdmin() ? ['jamia', 'zone', 'dept', 'media'] : ['dept'];
    let type = isNew ? (isAdmin() ? 'zone' : 'dept') : accessOf(u), media = (u.perms || []).indexOf('media') >= 0, fin = (u.perms || []).indexOf('finance') >= 0, pick = (u.depts || []).slice();
    const zones = [...new Set(((S.meta && S.meta.allZones) || realZones()))];
    const units = ((S.meta && S.meta.units) || []).filter(d => isAdmin() || d.zone === S.user.zone);
    let memberId = u.memberId || '';
    const s = sheet(`<h3>${isNew ? 'Give app access' : 'Edit access'}</h3><div class="subt">${isNew ? 'Choose the person, then what they can see.' : '@' + esc(u.username)}</div>
      <div class="field"><label>Person (from Tanzeem)</label><input class="input" id="fpq" placeholder="Search name or phone" autocomplete="off"><div id="fpl" class="plist"></div><div id="fpsel" class="subt"></div></div>
      <div class="field"><label>Full name</label><input class="input" id="fn" value="${esc(u.name || '')}"></div>
      <div class="field"><label>Username (used to sign in)</label><input class="input" id="fu" autocapitalize="none" value="${esc(u.username || '')}"></div>
      <div class="field"><label>Email (for password reset)</label><input class="input" id="fe" type="email" autocapitalize="none" value="${esc(u.email || '')}" placeholder="name@gmail.com"></div>
      ${self ? '' : `<div class="field"><label>Access</label><div class="opts" id="ftype">${types.map(t => `<button class="opt ${type === t ? 'on' : ''}" data-t="${t}">${ACCESS[t]}</button>`).join('')}</div></div>`}
      <div id="scopeBox"></div>
      ${isNew ? `<div class="field"><label>Password (leave empty to generate one)</label><input class="input" id="fpw" type="text" autocapitalize="none"></div>
        <label style="display:flex;gap:8px;align-items:center;font-size:14px;margin-bottom:14px"><input type="checkbox" id="fmail"> Email the login details to this person</label>` : ''}
      <button class="btn btn-navy btn-block" id="fs">${isNew ? 'Create account' : 'Save changes'}</button>
      ${!isNew && !self ? `<div class="actions" style="margin-top:10px">
        <button class="btn btn-call" id="frp">${I.key} Reset password</button>
        <button class="btn ${u.active ? 'btn-rm' : 'btn-wa'}" id="fa">${u.active ? I.pause + ' Pause' : I.play + ' Activate'}</button>
        ${isAdmin() ? `<button class="btn btn-rm" id="fdel">${I.trash} Delete</button>` : ''}</div>` : ''}`);
    const box = s.querySelector('#scopeBox');
    // person picker
    let PEOPLE = [];
    const showSel = () => { const m = PEOPLE.find(x => x.id === memberId); s.querySelector('#fpsel').innerHTML = m ? `${I.check} <b>${esc(m.name)}</b> · ${esc(m.level)}${m.dept ? ' · ' + esc(m.dept) : ''}${m.zone ? ' · ' + esc(m.zone) : ''} <button class="linkbtn" id="fpx">change</button>` : (memberId ? 'Linked to Tanzeem' : 'Not linked to anyone in Tanzeem yet'); const x = s.querySelector('#fpx'); if (x) x.onclick = () => { memberId = ''; showSel(); s.querySelector('#fpq').focus(); }; };
    const pickPerson = m => {
      memberId = m.id; s.querySelector('#fn').value = m.name; s.querySelector('#fpl').innerHTML = ''; s.querySelector('#fpq').value = '';
      if (isNew && !s.querySelector('#fu').value) s.querySelector('#fu').value = m.name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '').slice(0, 20);
      if (isNew && m.email && !s.querySelector('#fe').value) s.querySelector('#fe').value = m.email;
      // suggest access from their responsibility
      const r = String(m.resp || ''), zr = ((S.meta && S.meta.allZones) || []).find(z => r.indexOf('Nazim ' + z) >= 0), ur = units.filter(d => r.indexOf('Nazim ' + d.name) >= 0).map(d => d.name);
      if (isNew && zr && isAdmin()) { type = 'zone'; u.zone = zr; } else if (isNew && ur.length) { type = 'dept'; pick = ur; }
      s.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === type)); drawScope(); showSel();
    };
    api('members').then(j => { PEOPLE = j.members || []; const pre0 = isNew && memberId && PEOPLE.find(x => x.id === memberId); if (pre0) pickPerson(pre0); else showSel(); }).catch(() => { });
    s.querySelector('#fpq').oninput = e => {
      const q = e.target.value.toLowerCase().trim(); const box2 = s.querySelector('#fpl');
      if (q.length < 2) { box2.innerHTML = ''; return; }
      const hits = PEOPLE.filter(m => (m.name + ' ' + m.phone + ' ' + m.reg).toLowerCase().indexOf(q) >= 0).slice(0, 6);
      box2.innerHTML = hits.map(m => `<button class="prow" data-pm="${esc(m.id)}"><b>${esc(m.name)}</b><span>${esc(m.level)}${m.dept ? ' · ' + esc(m.dept) : ''}${m.account ? ' · has @' + esc(m.account) : ''}</span></button>`).join('') || '<div class="subt">Not in Tanzeem — add them in Tanzeem first.</div>';
      box2.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => pickPerson(PEOPLE.find(m => m.id === b.dataset.pm)));
    };
    const drawScope = () => {
      if (self) { box.innerHTML = ''; return; }
      const mediaToggle = isAdmin() ? `<label class="switch"><input type="checkbox" id="fmd" ${media ? 'checked' : ''}> <span>Also in the media team</span></label><label class="switch"><input type="checkbox" id="ffn" ${fin ? 'checked' : ''}> <span>Finance team — sees all ayanat, approves & pays expenses</span></label>` : '';
      if (type === 'zone') box.innerHTML = `<div class="field"><label>Which zone is this person the Nazim of?</label><select class="input" id="fz">${zones.map(z => `<option ${u.zone === z ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div><div class="subt" style="margin-top:-6px">Sees every department and hostel of this zone.</div>${mediaToggle}`;
      else if (type === 'dept') {
        const pz = pick.length ? (units.find(d => d.name === pick[0]) || {}).zone : '';
        const byZone = {}; units.forEach(d => (byZone[d.zone] = byZone[d.zone] || []).push(d));
        box.innerHTML = `<div class="field"><label>Department(s) / hostel(s) — sees only these</label>${Object.keys(byZone).map(z => `<div class="ug">${esc(z)}</div><div class="chips" style="flex-wrap:wrap">${byZone[z].map(d => `<button class="chip ${pick.indexOf(d.name) >= 0 ? 'on' : ''} ${pz && pz !== z ? 'dim' : ''}" data-d="${esc(d.name)}">${esc(d.name)}</button>`).join('')}</div>`).join('')}</div>${mediaToggle}`;
        box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = units.find(x => x.name === b.dataset.d); const z = d.zone; if (pick.length && (units.find(x => x.name === pick[0]) || {}).zone !== z) pick = []; pick = pick.indexOf(d.name) >= 0 ? pick.filter(x => x !== d.name) : pick.concat(d.name); drawScope(); });
      } else box.innerHTML = type === 'media' ? '<div class="subt">Sees only the media screens: IJT posts, upload, website posts and coverage.</div>' + (isAdmin() ? `<label class="switch"><input type="checkbox" id="ffn" ${fin ? 'checked' : ''}> <span>Finance team too</span></label>` : '') : '<div class="subt">Sees and manages everything.</div>';
      const md = box.querySelector('#fmd'); if (md) md.onchange = () => { media = md.checked; };
      const fn = box.querySelector('#ffn'); if (fn) fn.onchange = () => { fin = fn.checked; };
    };
    drawScope();
    s.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { type = b.dataset.t; s.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); drawScope(); });
    s.querySelector('#fs').onclick = async () => {
      const btn = s.querySelector('#fs');
      const data = { original: isNew ? '' : u.username, name: s.querySelector('#fn').value, username: s.querySelector('#fu').value, email: s.querySelector('#fe').value, memberId };
      if (self) Object.assign(data, { role: u.role, zone: u.zone, perms: u.perms, depts: u.depts });
      else if (type === 'jamia') Object.assign(data, { role: 'admin', zone: 'ALL', perms: [], depts: [] });
      else if (type === 'zone') Object.assign(data, { role: 'zone', zone: s.querySelector('#fz').value, perms: ['requests', 'tanzeem', 'reports'].concat(media ? ['media'] : [], fin ? ['finance'] : []), depts: [] });
      else if (type === 'media') Object.assign(data, { role: 'member', zone: u.zone && u.zone !== 'ALL' ? u.zone : realZones()[0], perms: ['media'].concat(fin ? ['finance'] : []), depts: [] });
      else {
        if (!pick.length) return toast('Choose the department(s) or hostel(s)');
        Object.assign(data, { role: 'member', zone: (units.find(d => d.name === pick[0]) || {}).zone, perms: ['requests', 'tanzeem'].concat(media ? ['media'] : [], fin ? ['finance'] : []), depts: pick });
      }
      if (isNew) { data.password = s.querySelector('#fpw').value; data.sendEmail = s.querySelector('#fmail').checked; }
      btn.disabled = true;
      try {
        const j = await api('saveUser', { user: data });
        s.remove();
        if (isNew) showPassword(data.username, j.password, data.sendEmail && data.email); else toast('Saved');
        renderAccounts();
      } catch (e) { toast(e.message); btn.disabled = false; }
    };
    const frp = s.querySelector('#frp'); if (frp) frp.onclick = () => { s.remove(); openReset(u); };
    const fa = s.querySelector('#fa'); if (fa) fa.onclick = async () => {
      if (u.active && !window.confirm('Pause ' + (u.name || u.username) + '? They will be signed out and cannot sign in until reactivated.')) return;
      try { await api('setActive', { username: u.username, active: !u.active }); s.remove(); toast(u.active ? 'Account paused' : 'Account activated'); renderAccounts(); } catch (e) { toast(e.message); }
    };
    const fdel = s.querySelector('#fdel'); if (fdel) fdel.onclick = async () => {
      if (!window.confirm('Delete the account @' + u.username + ' permanently? This cannot be undone. (To block temporarily, use Pause instead.)')) return;
      try { await api('deleteUser', { username: u.username }); s.remove(); toast('Account deleted'); renderAccounts(); } catch (e) { toast(e.message); }
    };
  }
  function openReset(u) {
    const s = sheet(`<h3>Reset password</h3><div class="subt">${esc(u.name || u.username)} · @${esc(u.username)}</div>
      <div class="field"><label>New password (leave empty to generate one)</label><input class="input" id="rp" type="text" autocapitalize="none"></div>
      <button class="btn btn-navy btn-block" id="rs">Set new password</button>
      ${u.email ? `<button class="btn btn-block" style="background:var(--blue-soft);color:var(--ink-1);margin-top:10px" id="rm">${I.mail} Generate & email to ${esc(u.email)}</button>` : '<div class="notice" style="margin-top:12px">Add an email address to this account to send passwords by email.</div>'}`);
    const go = async mail => {
      try { const j = await api('resetPassword', { username: u.username, password: mail ? '' : s.querySelector('#rp').value, sendEmail: mail }); s.remove(); showPassword(u.username, j.password, j.mailed && u.email); }
      catch (e) { toast(e.message); }
    };
    s.querySelector('#rs').onclick = () => go(false);
    const rm = s.querySelector('#rm'); if (rm) rm.onclick = () => go(true);
  }
  function showPassword(username, password, mailedTo) {
    const text = 'Jamiat UET app\nUsername: ' + username + '\nPassword: ' + password + '\nSign in: ' + location.href.split('#')[0] + '#/login';
    const s = sheet(`<h3>Login details</h3><div class="subt">${mailedTo ? 'Also emailed to ' + esc(mailedTo) + '.' : 'Share these with the person. The password will not be shown again.'}</div>
      <dl class="kv"><dt>Username</dt><dd><b>${esc(username)}</b></dd><dt>Password</dt><dd><b>${esc(password)}</b></dd></dl>
      <div class="actions"><button class="btn btn-call" id="cp">${I.copy} Copy</button><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${I.wa} Send on WhatsApp</a></div>
      <button class="btn btn-navy btn-block" style="margin-top:10px" id="ok">Done</button>`);
    s.querySelector('#cp').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(text).then(() => toast('Copied')); };
    s.querySelector('#ok').onclick = () => s.remove();
  }

  // ---------- shared helpers (structure / tanzeem / reports) ----------
  const LEVELS = ['Karkun', 'Rafiq', 'Umeedwar', 'Rukn'];
  const LEVEL_PLURAL = { Karkun: 'Karkunan', Rafiq: 'Rufaqa', Umeedwar: 'Umeedwaran', Rukn: 'Arkan' };
  const LEVEL_CLASS = { Karkun: 'lv-k', Rafiq: 'lv-r', Umeedwar: 'lv-u', Rukn: 'lv-a' };
  const fmtDate = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const isoDay = iso => { const d = new Date(iso); if (isNaN(d)) return ''; const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  function since(iso) {
    const d = (Date.now() - new Date(iso).getTime()) / 86400000;
    if (isNaN(d)) return '';
    if (d < 1) return 'today';
    if (d < 30) { const n = Math.round(d); return n + (n === 1 ? ' day' : ' days'); }
    if (d < 365) { const n = Math.round(d / 30); return n + (n === 1 ? ' month' : ' months'); }
    const y = (d / 365).toFixed(1).replace('.0', ''); return y + (y === '1' ? ' year' : ' years');
  }
  const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
  const canEditUnit = u => isAdmin() || (S.user.role === 'zone' && u.zone === S.user.zone);
  const sel = (id, opts, cur, blank) => `<select class="input" id="${id}">${blank !== undefined ? `<option value="">${esc(blank)}</option>` : ''}${opts.map(o => { const v = typeof o === 'string' ? o : o[0], l = typeof o === 'string' ? o : o[1]; return `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;

  // ---------- hierarchy / structure ----------
  let ORG = null;
  async function renderStructure() {
    shell('Our Structure', 'Where Jamiat UET is present', '<div class="spinner"></div>', '#/app');
    try { ORG = await api('structure'); } catch (e) { toast(e.message); return; }
    drawStructure();
  }
  function zoneStats(z) {
    const us = ORG.units.filter(u => u.zone === z.name);
    const lv = { Karkun: 0, Rafiq: 0, Umeedwar: 0, Rukn: 0 };
    us.forEach(u => { if (u.members && u.type === 'Department') LEVELS.forEach(l => lv[l] += u.members[l] || 0); });
    if (z.type === 'Hostels') us.forEach(u => { if (u.members) LEVELS.forEach(l => lv[l] += u.members[l] || 0); });
    return { us, nazm: us.filter(u => u.nazm).length, lv };
  }
  function drawStructure() {
    const view = S.orgView || (window.innerWidth >= 900 ? 'chart' : 'list');
    const zones = ORG.zones.filter(z => z.active);
    const units = ORG.units.filter(u => zones.some(z => z.name === u.zone));
    const totalNazm = units.filter(u => u.nazm).length;
    const tl = { Karkun: 0, Rafiq: 0, Umeedwar: 0, Rukn: 0 };
    zones.forEach(z => { const s = zoneStats(z); LEVELS.forEach(l => tl[l] += s.lv[l]); });
    const jamia = ORG.positions.filter(p => p.level === 'Jamia'), shoba = ORG.positions.filter(p => p.level !== 'Jamia');
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="kpis">
        <div class="kpi blue"><b>${pct(totalNazm, units.length)}%</b><span>Coverage · ${totalNazm}/${units.length} units</span></div>
        <div class="kpi"><b>${zones.length}</b><span>Zones</span></div>
        <div class="kpi green"><b>${tl.Rukn + tl.Umeedwar + tl.Rafiq}</b><span>Arkan · Umeedwar · Rufaqa</span></div>
        <div class="kpi"><b>${tl.Karkun}</b><span>Karkunan</span></div>
      </div>
      <div class="toolbar">
        <div class="seg" style="margin:0;flex:1">${[['chart', 'Chart'], ['list', 'List']].map(([k, l]) => `<button class="${view === k ? 'on' : ''}" data-view="${k}">${l}</button>`).join('')}</div>
        ${isAdmin() ? `<button class="btn btn-sm btn-call" id="addZone" style="flex:none">${I.plus} Zone</button>` : ''}
      </div>
      <div class="legend"><span><i class="dot on"></i>Nazm in place</span><span><i class="dot"></i>No nazm yet</span>${isAdmin() || S.user.role === 'zone' ? '<span>Tap a unit to assign its Nazim</span>' : ''}</div>
      ${view === 'chart' ? chartHtml(jamia, shoba, zones) : listHtml(jamia, shoba, zones)}`;
    main.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { S.orgView = b.dataset.view; drawStructure(); });
    main.querySelectorAll('[data-unit]').forEach(b => b.onclick = e => { e.stopPropagation(); const u = ORG.units.find(x => x.name === b.dataset.unit); if (u) openUnit(u); });
    main.querySelectorAll('[data-zedit]').forEach(b => b.onclick = e => { e.stopPropagation(); openZoneEdit(ORG.zones.find(z => z.name === b.dataset.zedit)); });
    main.querySelectorAll('[data-uadd]').forEach(b => b.onclick = e => { e.stopPropagation(); openUnit(null, b.dataset.uadd); });
    main.querySelectorAll('[data-pos]').forEach(b => b.onclick = () => openPosition(ORG.positions.find(p => p.position === b.dataset.pos)));
    ['addPos', 'addPos2'].forEach(id => { const ap = document.getElementById(id); if (ap) ap.onclick = () => openPosition(null); });
    const az = document.getElementById('addZone'); if (az) az.onclick = () => openZoneEdit(null);
    const sc = main.querySelector('.org-scroll'); if (sc) sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
  }
  function posLine(p) { return `<div class="pos" data-pos="${esc(p.position)}"><small>${esc(p.position)}</small><b>${esc(p.name || 'Not assigned')}</b></div>`; }
  function unitRow(u) {
    const m = u.members;
    return `<button class="urow ${u.nazm ? 'on' : ''}" data-unit="${esc(u.name)}"><i class="dot ${u.nazm ? 'on' : ''}"></i><span class="un">${esc(u.name.replace(' (KSK)', ''))}${u.nazim ? `<small>${esc(u.nazim)}</small>` : ''}</span>${m && m.total ? `<span class="mc">${m.total}</span>` : ''}</button>`;
  }
  function zoneBox(z) {
    const s = zoneStats(z);
    const groups = [['Department', 'Departments'], ['Hostel', 'Hostels']].map(([t, l]) => [l, s.us.filter(u => u.type === t)]).filter(g => g[1].length);
    return `<div class="onode zone">
      <div class="zh" ${isAdmin() ? `data-zedit="${esc(z.name)}"` : ''}><b>${esc(z.name === 'Girls' ? 'Girls Zone' : z.name)}</b><small>${z.nazim ? 'Nazim: ' + esc(z.nazim) : 'Nazim not set'}</small></div>
      ${s.us.length ? `<div class="zcov"><span>${s.nazm}/${s.us.length} units</span><div class="progress"><i style="width:${pct(s.nazm, s.us.length)}%"></i></div></div>` : `<div class="zcov">General zone${(z.campus || '') === 'All' ? ' · both campuses' : ''}</div>`}
      <div class="zlv">${LEVELS.slice().reverse().map(l => `<span class="${LEVEL_CLASS[l]}" title="${LEVEL_PLURAL[l]}">${l[0] === 'R' && l === 'Rukn' ? 'A' : l[0]} ${s.lv[l]}</span>`).join('')}</div>
      ${groups.map(([l, list]) => `${groups.length > 1 ? `<div class="ug">${l}</div>` : ''}${list.map(unitRow).join('')}`).join('')}
      ${isAdmin() ? `<button class="uadd" data-uadd="${esc(z.name)}">${I.plus} Add unit</button>` : ''}
    </div>`;
  }
  function chartHtml(jamia, shoba, zones) {
    const campuses = ['Main', 'KSK', 'All'].map(c => [c, zones.filter(z => (['KSK', 'All'].includes(z.campus) ? z.campus : 'Main') === c)]).filter(c => c[1].length);
    return `<div class="org-scroll"><ul class="tree"><li>
      <div class="onode root"><img src="jamiat.png" alt=""><b>Jamiat UET</b>${jamia.map(posLine).join('')}</div>
      <ul>
        <li><div class="onode mid">Shoba-jaat</div><ul><li><div class="onode shoba">${shoba.map(p => `<div class="srow" data-pos="${esc(p.position)}"><b>${esc(p.position)}</b><small>${esc(p.name || 'Not assigned')}</small></div>`).join('')}${isAdmin() ? `<button class="uadd" id="addPos2">${I.plus} Add shoba</button>` : ''}</div></li></ul></li>
        ${campuses.map(([c, zs]) => `<li><div class="onode mid">${c === 'KSK' ? 'KSK (New) Campus' : c === 'All' ? 'Both campuses' : 'Main Campus'}</div><ul>${zs.map(z => `<li>${zoneBox(z)}</li>`).join('')}</ul></li>`).join('')}
      </ul></li></ul></div>
      <div class="hint">Swipe sideways to see the whole chart.</div>`;
  }
  function listHtml(jamia, shoba, zones) {
    return `<div class="acard" style="margin-bottom:12px"><b>Jamiat UET</b><div class="poslist">${jamia.concat(shoba).map(posLine).join('')}</div></div>
      <div class="zlist">${zones.map(zoneBox).join('')}</div>
      ${isAdmin() ? `<button class="btn btn-call btn-block" id="addPos" style="margin-top:12px">${I.plus} Add shoba / position</button>` : ''}`;
  }
  function openUnit(u, zone) {
    const isNew = !u; u = u || { name: '', type: 'Department', zone, campus: (ORG.zones.find(z => z.name === zone) || {}).campus || 'Main', codes: [], nazm: false, nazim: '', phone: '', notes: '', programs: '' };
    if (!isNew && !canEditUnit(u)) {
      return sheet(`<h3>${esc(u.name)}</h3><div class="subt">${esc(u.type)} · ${esc(u.zone)}</div><dl class="kv"><dt>Nazm</dt><dd>${u.nazm ? 'Yes' : 'Not yet'}</dd><dt>Nazim</dt><dd>${esc(u.nazim || '—')}</dd>${u.programs ? `<dt>Programs</dt><dd>${esc(u.programs)}</dd>` : ''}</dl>`);
    }
    const adm = isAdmin();
    const s = sheet(`<h3>${isNew ? 'New unit' : esc(u.name)}</h3><div class="subt">${isNew ? 'A department or hostel in ' + esc(zone) : esc(u.type) + ' · ' + esc(u.zone)}</div>
      ${adm ? `<div class="field"><label>Name</label><input class="input" id="un" value="${esc(u.name)}" placeholder="e.g. Civil or Iqbal Hall"></div>
        <div class="field"><label>Type</label>${sel('ut', ['Department', 'Hostel'], u.type)}</div>
        <div class="field"><label>Zone</label>${sel('uz', ORG.zones.map(z => z.name), u.zone)}</div>
        <div class="field" id="codesF"><label>Registration codes (comma separated, e.g. CS, SE)</label><input class="input" id="uc" value="${esc((u.codes || []).join(', '))}" style="text-transform:uppercase"></div>
        <div class="field" id="progF"><label>Degree programs</label><input class="input" id="upg" value="${esc(u.programs || '')}"></div>` : ''}
      <label class="switch"><input type="checkbox" id="unz" ${u.nazm ? 'checked' : ''}> <span>Nazm is in place here</span></label>
      <div class="field"><label>Nazim (name)</label><input class="input" id="unm" value="${esc(u.nazim || '')}" placeholder="Leave empty if not assigned"></div>
      <div class="field"><label>Nazim phone</label><input class="input" id="unp" inputmode="tel" value="${esc(u.phone || '')}"></div>
      <div class="field"><label>Notes</label><textarea class="input" id="uno" placeholder="e.g. Study circle every Thursday">${esc(u.notes || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="us">Save</button>
      ${adm && !isNew ? `<button class="btn btn-rm btn-block" style="margin-top:10px" id="ud">${I.trash} Delete unit</button>` : ''}`);
    const ut = s.querySelector('#ut'); const sync = () => { if (!ut) return; const h = ut.value === 'Hostel'; s.querySelector('#codesF').style.display = h ? 'none' : ''; s.querySelector('#progF').style.display = h ? 'none' : ''; }; if (ut) { ut.onchange = sync; sync(); }
    s.querySelector('#unm').oninput = e => { if (e.target.value.trim()) s.querySelector('#unz').checked = true; };
    s.querySelector('#us').onclick = async () => {
      const v = id => { const el = s.querySelector('#' + id); return el ? el.value : undefined; };
      const body = { original: isNew ? '' : u.name, name: v('un') !== undefined ? v('un') : u.name, type: v('ut') || u.type, zone: v('uz') || u.zone, codes: v('uc') !== undefined ? v('uc') : u.codes.join(','),
        programs: v('upg') !== undefined ? v('upg') : u.programs, nazm: s.querySelector('#unz').checked, nazim: v('unm'), phone: v('unp'), notes: v('uno') };
      body.campus = (ORG.zones.find(z => z.name === body.zone) || {}).campus || 'Main';
      try { await api('saveUnit', { unit: body }); s.remove(); toast('Saved'); S.meta = null; renderStructure(); } catch (e) { toast(e.message); }
    };
    const ud = s.querySelector('#ud'); if (ud) ud.onclick = async () => {
      if (!window.confirm('Delete ' + u.name + '?')) return;
      try { await api('deleteUnit', { name: u.name }); s.remove(); toast('Deleted'); S.meta = null; renderStructure(); } catch (e) { toast(e.message); }
    };
  }
  function openZoneEdit(z) {
    if (!isAdmin()) return;
    const isNew = !z; z = z || { name: '', active: true, campus: 'Main', type: 'Departments', nazim: '', phone: '' };
    const s = sheet(`<h3>${isNew ? 'New zone' : 'Edit zone'}</h3><div class="subt">${isNew ? 'Add a zone, then add its units.' : 'Renaming updates units, accounts, members and requests too.'}</div>
      <div class="field"><label>Zone name</label><input class="input" id="zn" value="${esc(z.name)}" placeholder="e.g. Hostel Zone"></div>
      <div class="field"><label>Campus</label>${sel('zc', [['Main', 'Main Campus'], ['KSK', 'KSK (New) Campus']], z.campus)}</div>
      <div class="field"><label>Zone made up of</label>${sel('zt', [['Departments', 'Departments'], ['Hostels', 'Hostels'], ['Campus', 'Whole campus (departments + hostels)']], z.type)}</div>
      <div class="field"><label>Nazim Zone</label><input class="input" id="zz" value="${esc(z.nazim)}"></div>
      <div class="field"><label>Nazim phone</label><input class="input" id="zp" inputmode="tel" value="${esc(z.phone)}"></div>
      ${isNew ? '' : `<label class="switch"><input type="checkbox" id="za" ${z.active ? 'checked' : ''}> <span>Active</span></label>`}
      <button class="btn btn-navy btn-block" id="zs">Save</button>`);
    s.querySelector('#zs').onclick = async () => {
      const body = { original: z.name, name: s.querySelector('#zn').value, campus: s.querySelector('#zc').value, type: s.querySelector('#zt').value, nazim: s.querySelector('#zz').value, phone: s.querySelector('#zp').value, active: isNew ? true : s.querySelector('#za').checked };
      try { await api('saveZone', { zone: body }); s.remove(); toast('Saved'); S.meta = null; renderStructure(); } catch (e) { toast(e.message); }
    };
  }
  function openPosition(p) {
    if (!isAdmin()) { if (p) sheet(`<h3>${esc(p.position)}</h3><dl class="kv"><dt>Name</dt><dd>${esc(p.name || '—')}</dd>${p.notes ? `<dt>Looks after</dt><dd>${esc(p.notes)}</dd>` : ''}</dl>`); return; }
    const isNew = !p; p = p || { position: '', level: 'Shoba', name: '', phone: '', notes: '' };
    const s = sheet(`<h3>${isNew ? 'New shoba / position' : esc(p.position)}</h3><div class="subt">One person can hold several responsibilities.</div>
      <div class="field"><label>Position / Shoba</label><input class="input" id="pp" value="${esc(p.position)}" placeholder="e.g. Finance"></div>
      <div class="field"><label>Level</label>${sel('pl', [['Jamia', 'Jamia level (Nazim, Motamid)'], ['Shoba', 'Shoba (department)']], p.level)}</div>
      <div class="field"><label>Name</label><input class="input" id="pn" value="${esc(p.name)}"></div>
      <div class="field"><label>Phone</label><input class="input" id="pph" inputmode="tel" value="${esc(p.phone)}"></div>
      <div class="field"><label>Looks after</label><input class="input" id="pno" value="${esc(p.notes)}" placeholder="e.g. Tanzeem sazi, afrad sazi"></div>
      <button class="btn btn-navy btn-block" id="ps">Save</button>
      ${isNew ? '' : `<button class="btn btn-rm btn-block" style="margin-top:10px" id="pd">${I.trash} Delete</button>`}`);
    s.querySelector('#ps').onclick = async () => {
      try { await api('savePosition', { pos: { original: p.position, position: s.querySelector('#pp').value, level: s.querySelector('#pl').value, name: s.querySelector('#pn').value, phone: s.querySelector('#pph').value, notes: s.querySelector('#pno').value } }); s.remove(); toast('Saved'); renderStructure(); }
      catch (e) { toast(e.message); }
    };
    const pd = s.querySelector('#pd'); if (pd) pd.onclick = async () => { if (!window.confirm('Delete ' + p.position + '?')) return; try { await api('deletePosition', { position: p.position }); s.remove(); renderStructure(); } catch (e) { toast(e.message); } };
  }

  // ---------- tanzeem ----------
  const TZ = { members: [], nisaab: [], level: 'all', status: 'Active', zone: 'all', q: '', flag: '' };
  async function renderTanzeem() {
    if (!hasPerm('tanzeem')) { location.hash = '#/app'; return; }
    shell('Tanzeem', isAdmin() ? 'All zones' : S.user.zone, '<div class="spinner"></div>', '#/app');
    try { const [j] = await Promise.all([api('members'), loadMeta()]); TZ.members = j.members || []; TZ.nisaab = j.nisaab || []; } catch (e) { toast(e.message); }
    drawTanzeem();
  }
  const nextLevel = l => LEVELS[LEVELS.indexOf(l) + 1] || '';
  function bookProgress(m) {
    const nl = nextLevel(m.level); if (!nl) return null;
    const req = TZ.nisaab.filter(n => n.stage === nl); if (!req.length) return null;
    const done = req.filter(n => m.books.indexOf(n.title) >= 0).length;
    return { next: nl, done, total: req.length };
  }
  const stale = m => m.status === 'Active' && (!m.lastContact || Date.now() - new Date(m.lastContact).getTime() > 30 * 86400000);
  const TZF = { dept: '', noreg: false, nophone: false };
  const tzCount = () => (TZ.status !== 'Active' ? 1 : 0) + (TZ.zone !== 'all' ? 1 : 0) + (TZF.dept ? 1 : 0) + (TZF.noreg ? 1 : 0) + (TZF.nophone ? 1 : 0);
  function tzMatch(m, ignoreLevel) {
    if (TZ.status !== 'all' && m.status !== TZ.status) return false;
    if (!ignoreLevel && TZ.level !== 'all' && m.level !== TZ.level) return false;
    if (TZ.zone !== 'all' && m.zone !== TZ.zone) return false;
    if (TZF.dept && m.dept !== TZF.dept && m.hostel !== TZF.dept) return false;
    if (TZF.noreg && m.reg) return false;
    if (TZF.nophone && m.phone) return false;
    if (TZ.q && ![m.name, m.phone, m.reg, m.dept, m.hostel, m.resp].join(' ').toLowerCase().includes(TZ.q.toLowerCase())) return false;
    return true;
  }
  function drawTanzeem() {
    const all = TZ.members;
    const base = all.filter(m => tzMatch(m, true));
    const list = base.filter(m => TZ.level === 'all' || m.level === TZ.level)
      .sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level) || a.name.localeCompare(b.name));
    const act = [];
    if (TZ.status !== 'Active') act.push(['status', TZ.status === 'all' ? 'Any status' : TZ.status]);
    if (TZ.zone !== 'all') act.push(['zone', TZ.zone]); if (TZF.dept) act.push(['dept', TZF.dept]);
    if (TZF.noreg) act.push(['noreg', 'Reg. no. missing']); if (TZF.nophone) act.push(['nophone', 'No phone']);
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar"><div class="search">${I.search}<input class="input" id="tq" placeholder="Search name, reg. no., phone" value="${esc(TZ.q)}"></div>
        <button class="btn btn-sv sbtn" id="tflt" aria-label="Filters" style="position:relative">${I.filter || I.search}${tzCount() ? `<span class="fbadge">${tzCount()}</span>` : ''}</button>
        <button class="btn btn-sv sbtn" id="svallT" aria-label="Save these to phone contacts">${I.uplus}</button></div>
      <div class="lvseg">${['all', ...LEVELS.slice().reverse()].map(l => `<button class="${TZ.level === l ? 'on' : ''} ${l === 'all' ? '' : LEVEL_CLASS[l]}" data-lv="${l}"><b>${l === 'all' ? base.length : base.filter(m => m.level === l).length}</b><span>${l === 'all' ? 'All' : LV_SHORT[l]}</span></button>`).join('')}</div>
      ${act.length ? `<div class="chips">${act.map(([k, l]) => `<button class="chip on" data-rmf="${k}">${esc(l)} ✕</button>`).join('')}</div>` : ''}
      <div class="mhead"><span>${list.length} ${list.length === 1 ? 'person' : 'people'}</span>${isAdmin() ? `<button class="linkbtn" id="nis" style="font-size:12px">${I.book} Nisaab</button>` : `<span>${list.filter(m => m.phone).length} with number</span>`}</div>
      <div class="mlist">${list.length ? list.map(memberCard).join('') : `<div class="empty">${I.users}<div>${all.length ? 'No one matches this filter' : 'No members added yet. Tap + to add.'}</div></div>`}</div>`;
    main.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { TZ.level = b.dataset.lv; drawTanzeem(); });
    main.querySelectorAll('[data-rmf]').forEach(b => b.onclick = () => { const k = b.dataset.rmf; if (k === 'status') TZ.status = 'Active'; else if (k === 'zone') TZ.zone = 'all'; else TZF[k] = k === 'dept' ? '' : false; drawTanzeem(); });
    main.querySelectorAll('[data-mem]').forEach(b => b.onclick = e => { if (e.target.closest('a,button')) return; openMember(TZ.members.find(m => m.id === b.dataset.mem)); });
    main.querySelectorAll('[data-addph]').forEach(b => b.onclick = e => { e.stopPropagation(); openMember(TZ.members.find(m => m.id === b.dataset.addph)); setTimeout(() => { const i = document.getElementById('mp'); if (i) i.focus(); }, 200); });
    document.getElementById('tflt').onclick = openTzFilters;
    document.getElementById('svallT').onclick = () => saveAll(list, 'UET J Tanzeem' + (TZ.level !== 'all' ? ' ' + TZ.level : ''));
    const nis = document.getElementById('nis'); if (nis) nis.onclick = openNisaab;
    let fab = document.getElementById('fab'); if (!fab) { fab = document.createElement('button'); fab.id = 'fab'; fab.className = 'fab'; fab.setAttribute('aria-label', 'Add member'); fab.innerHTML = I.plus; $app.appendChild(fab); }
    fab.onclick = () => openMember(null);
    const q = document.getElementById('tq');
    q.oninput = () => { TZ.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; drawTanzeem(); const n = document.getElementById('tq'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
  }
  function openTzFilters() {
    const all = TZ.members, uniq = a => [...new Set(a.filter(Boolean))].sort();
    const zones = uniq(all.map(m => m.zone)), depts = uniq(all.flatMap(m => [m.dept, m.hostel]));
    const T = { status: TZ.status, zone: TZ.zone, dept: TZF.dept, noreg: TZF.noreg, nophone: TZF.nophone };
    const sts = ['Active', 'Partially Active', 'Inactive', 'Graduated', 'Left', 'all'];
    const s = sheet(`<h3>Filters</h3><div class="subt">Use as many as you like together.</div>
      <label class="lbl2">Status</label><div class="chips" style="flex-wrap:wrap">${sts.map(x => `<button class="chip ${T.status === x ? 'on' : ''}" data-fst="${x}">${x === 'all' ? 'Any status' : x}</button>`).join('')}</div>
      ${isAdmin() && zones.length > 1 ? `<div class="field"><label>Zone</label><select class="input" id="fz"><option value="all">All zones</option>${zones.map(z => `<option ${T.zone === z ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>Department / hostel</label><select class="input" id="fd"><option value="">Any</option>${depts.map(d => `<option ${T.dept === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></div>
      <label class="lbl2">Missing details</label><div class="chips" style="flex-wrap:wrap"><button class="chip ${T.noreg ? 'on' : ''}" data-fx="noreg">Reg. no. missing<span class="n">${all.filter(m => !m.reg).length}</span></button><button class="chip ${T.nophone ? 'on' : ''}" data-fx="nophone">No phone<span class="n">${all.filter(m => !m.phone).length}</span></button></div>
      <div class="ibar"><button class="btn btn-sv" id="fclr">Clear all</button><button class="btn btn-blue" id="fok">Show</button></div>`);
    s.querySelectorAll('[data-fst]').forEach(b => b.onclick = () => { T.status = b.dataset.fst; s.querySelectorAll('[data-fst]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => { T[b.dataset.fx] = !T[b.dataset.fx]; b.classList.toggle('on'); });
    s.querySelector('#fclr').onclick = () => { TZ.status = 'Active'; TZ.zone = 'all'; Object.assign(TZF, { dept: '', noreg: false, nophone: false }); s.remove(); drawTanzeem(); };
    s.querySelector('#fok').onclick = () => { const z = s.querySelector('#fz'); TZ.status = T.status; TZ.zone = z ? z.value : 'all'; Object.assign(TZF, { dept: s.querySelector('#fd').value, noreg: T.noreg, nophone: T.nophone }); s.remove(); drawTanzeem(); };
  }
  function memberCard(m) {
    const showSince = (m.level === 'Karkun' || m.level === 'Rafiq') && m.since;
    const sub = [m.reg || '', showSince ? (since(m.since) === 'today' ? 'since today' : since(m.since)) : '', m.status !== 'Active' ? m.status : ''].filter(Boolean);
    return `<div class="mrow" data-mem="${esc(m.id)}">
      <div class="mtop"><span class="av ${LEVEL_CLASS[m.level]}">${esc(initials(m.name))}</span>
        <span class="tx"><b>${esc(m.name)}</b>${m.resp ? `<small class="rsp">${esc(m.resp)}</small>` : ''}<small>${m.reg ? '' : '<em class="redtxt">Reg. no. missing</em>'}${esc(sub.join(' · '))}</small></span>
        <span class="lvtag ${LEVEL_CLASS[m.level]}">${LV_SHORT[m.level] || esc(m.level)}</span></div>
      ${m.phone ? `<div class="mbtns"><a class="mb c" href="tel:${esc(m.phone)}">${I.phone}<span>Call</span></a><a class="mb w" href="${waLink(m.phone)}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp</span></a>${isSaved(m.phone) ? `<span class="mb done">${I.check}<span>Saved</span></span>` : svBtn(m, 'mb s')}</div>`
        : `<div class="mbtns"><button class="mb x" data-addph="${esc(m.id)}">${I.plus}<span>No phone number — add it</span></button></div>`}
    </div>`;
  }
  function memberUnits() {
    const units = (S.meta && S.meta.units) || [];
    const mine = u => isAdmin() || u.zone === S.user.zone;
    return { depts: units.filter(u => u.type === 'Department' && mine(u)), hostels: units.filter(u => u.type === 'Hostel') };
  }
  function openMember(m) {
    const isNew = !m;
    m = m || { name: '', phone: '', reg: '', level: 'Karkun', since: new Date().toISOString(), dept: '', hostel: '', resp: '', status: 'Active', books: [], nextStep: '', nextDate: '', remarks: '' };
    const { depts, hostels } = memberUnits();
    const grp = list => { const by = {}; list.forEach(u => (by[u.zone] = by[u.zone] || []).push(u)); return Object.keys(by).map(z => `<optgroup label="${esc(z)}">${by[z].map(u => `<option value="${esc(u.name)}">${esc(u.name)}</option>`).join('')}</optgroup>`).join(''); };
    const li = LEVELS.indexOf(m.level);
    const books = m.books.slice();
    const s = sheet(`<h3>${isNew ? 'Add member' : esc(m.name)}</h3>
      <div class="subt">${isNew ? 'Karkun, Rafiq, Umeedwar or Rukn' : esc([m.dept, m.hostel].filter(Boolean).join(' · ')) + (m.source ? ' · from ' + esc(m.source) : '')}</div>
      ${isNew ? '' : `<div class="ladder">${LEVELS.map((l, i) => `<div class="${i < li ? 'done' : i === li ? 'cur' : ''}"><i></i><span>${l}</span></div>`).join('')}</div>
        <div class="actions" style="margin-bottom:14px">
          <button class="btn btn-call" data-log="contact">${I.phone} Log contact</button>
          <button class="btn btn-wa" data-log="meeting">${I.users} Log meeting</button>
          <button class="btn btn-upd" data-log="remark">${I.file} Remark</button>
        </div>`}
      <div class="field"><label>Full name *</label><input class="input" id="mn" value="${esc(m.name)}"></div>
      <div class="two"><div class="field"><label>Phone</label><input class="input" id="mp" inputmode="tel" value="${esc(m.phone)}"></div>
        <div class="field"><label>Registration no. *</label><input class="input ${m.reg ? '' : 'err'}" id="mr" value="${esc(m.reg)}" placeholder="2025-CS-12"></div></div>
      ${!m.reg ? '<div class="errline">Registration number is missing — please add it. The department is picked from it automatically.</div>' : ''}
      <div class="two"><div class="field"><label>Level</label>${sel('ml', LEVELS, m.level)}</div>
        <div class="field"><label>Level since</label><input class="input" type="date" id="ms" value="${esc(isoDay(m.since))}"></div></div>
      ${!isNew && nextLevel(m.level) ? `<button class="linkbtn" id="promote" style="margin:-6px 0 12px">${I.star} Promote to ${nextLevel(m.level)} today</button>` : ''}
      <div class="field"><label>Department</label><select class="input" id="md"><option value="">—</option>${grp(depts)}</select></div>
      <div class="field"><label>Hostel (if a hostelite)</label><select class="input" id="mh"><option value="">Day scholar / not in hostel</option>${grp(hostels)}</select></div>
      <div class="field"><label>Designation / responsibilities</label><input class="input" id="mresp" value="${esc(m.resp)}" placeholder="Use “Assign responsibility” below"></div>
      ${!isNew && (isAdmin() || S.user.role === 'zone') ? `<div class="actions" style="margin:-4px 0 14px"><button class="btn btn-mv" id="masg">${I.star} Assign responsibility</button>${isAdmin() ? `<button class="btn btn-mv h" id="mtrf">${I.send} Transfer block</button>` : ''}</div>` : ''}
      ${!isNew && isAdmin() ? (m.account ? `<a class="linkbtn" href="#/app/accounts" style="margin:-6px 0 14px;display:inline-flex">${I.key} Has app access: @${esc(m.account)}</a>` : `<button class="linkbtn" id="macc" style="margin:-6px 0 14px">${I.key} Give app access</button>`) : ''}
      <div class="field"><label>Status</label>${sel('mst', (S.meta && S.meta.memberStatuses) || ['Active', 'Inactive', 'Graduated', 'Left'], m.status)}</div>
      <div id="bookBox"></div>
      <div class="two"><div class="field"><label>Next step</label><input class="input" id="mns" value="${esc(m.nextStep)}" placeholder="e.g. Meet Nazim Ilaqa"></div>
        <div class="field"><label>By date</label><input class="input" type="date" id="mnd" value="${esc(isoDay(m.nextDate))}"></div></div>
      <div class="field"><label>Remarks</label><textarea class="input" id="mrm" placeholder="How is he progressing?">${esc(m.remarks)}</textarea></div>
      <button class="btn btn-navy btn-block" id="msave">${isNew ? 'Add member' : 'Save'}</button>
      ${isNew ? '' : `<h3 class="h-sec" style="margin-top:20px">History</h3><div id="hist"><div class="spinner"></div></div>
        ${isAdmin() ? `<button class="btn btn-rm btn-block" style="margin-top:12px" id="mdel">${I.trash} Delete member</button>` : ''}`}`);
    s.querySelector('#md').value = m.dept || ''; s.querySelector('#mh').value = m.hostel || '';
    const drawBooks = () => {
      const lv = s.querySelector('#ml').value, upto = LEVELS.indexOf(lv) + 1;
      const stages = LEVELS.slice(1, upto + 1);
      const items = TZ.nisaab.filter(n => stages.indexOf(n.stage) >= 0);
      s.querySelector('#bookBox').innerHTML = items.length ? `<div class="field"><label>Syllabus completed</label>${stages.map(st => { const its = items.filter(n => n.stage === st); return its.length ? `<div class="ug">For ${st}</div><div class="opts">${its.map(n => `<button class="opt ${books.indexOf(n.title) >= 0 ? 'on' : ''}" data-book="${esc(n.title)}">${esc(n.title)}${n.kind === 'Hifz' ? ' (Hifz)' : ''}</button>`).join('')}</div>` : ''; }).join('')}</div>`
        : (isAdmin() ? '<div class="notice">Add the syllabus (Nisaab) from the Tanzeem page to track books for each level.</div>' : '');
      s.querySelectorAll('[data-book]').forEach(b => b.onclick = () => { const t = b.dataset.book, i = books.indexOf(t); if (i >= 0) books.splice(i, 1); else books.push(t); b.classList.toggle('on'); });
    };
    drawBooks(); s.querySelector('#ml').onchange = drawBooks;
    const pr = s.querySelector('#promote'); if (pr) pr.onclick = () => { s.querySelector('#ml').value = nextLevel(m.level); s.querySelector('#ms').value = isoDay(new Date()); drawBooks(); pr.textContent = 'Will be saved as ' + nextLevel(m.level) + ' from today — tap Save'; };
    s.querySelector('#msave').onclick = async () => {
      const b = s.querySelector('#msave'); b.disabled = true;
      const v = id => s.querySelector('#' + id).value;
      if (!v('mn').trim()) { b.disabled = false; return toast('Name is required'); }
      if (!v('mr').trim()) { b.disabled = false; s.querySelector('#mr').classList.add('err'); s.querySelector('#mr').focus(); return toast('Registration number is required'); }
      const data = { requireReg: true, id: m.id || '', name: v('mn'), phone: v('mp'), reg: v('mr'), level: v('ml'), since: v('ms'), dept: v('md'), hostel: v('mh'), resp: v('mresp'), status: v('mst'), books, nextStep: v('mns'), nextDate: v('mnd'), remarks: v('mrm') };
      try { await api('saveMember', { member: data }); s.remove(); toast(isNew ? 'Member added' : 'Saved'); renderTanzeem(); } catch (e) { toast(e.message); b.disabled = false; }
    };
    s.querySelectorAll('[data-log]').forEach(b => b.onclick = async () => {
      const type = b.dataset.log;
      let detail = '';
      if (type === 'remark') { detail = window.prompt('Remark for ' + m.name); if (!detail) return; }
      else { detail = window.prompt(type === 'contact' ? 'What was discussed? (optional)' : 'Meeting note (optional)', '') || ''; }
      try { await api('logMember', { id: m.id, type, detail }); toast('Saved'); m.lastContact = type !== 'remark' ? new Date().toISOString() : m.lastContact; if (type === 'remark') { m.remarks = detail; s.querySelector('#mrm').value = detail; } loadHist(); } catch (e) { toast(e.message); }
    });
    const ma = s.querySelector('#masg'); if (ma) ma.onclick = () => { s.remove(); openAssign(m); };
    const mt = s.querySelector('#mtrf'); if (mt) mt.onclick = () => { s.remove(); openTransfer(m); };
    const mc = s.querySelector('#macc'); if (mc) mc.onclick = async () => { await loadMeta(); s.remove(); openUser(null, { name: m.name, username: m.name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '').slice(0, 20), memberId: m.id, email: m.email || '', role: 'member', zone: m.zone, perms: ['requests', 'tanzeem'] }); };
    const md = s.querySelector('#mdel'); if (md) md.onclick = async () => { if (!window.confirm('Delete ' + m.name + ' permanently? To keep the record, set status to “Left” instead.')) return; try { await api('deleteMember', { id: m.id }); s.remove(); renderTanzeem(); } catch (e) { toast(e.message); } };
    const loadHist = async () => {
      const h = s.querySelector('#hist'); if (!h) return;
      try {
        const j = await api('memberHistory', { id: m.id });
        h.innerHTML = (j.history || []).length ? `<div class="tl">${j.history.map(x => `<div class="tli t-${esc(x.type)}"><b>${esc(x.detail)}</b><small>${esc(fmtDate(x.time))} · ${esc(x.by)}</small></div>`).join('')}</div>` : '<div class="hint">No history yet.</div>';
      } catch (e) { h.innerHTML = ''; }
    };
    if (!isNew) loadHist();
  }
  function openNisaab() {
    const block = st => TZ.nisaab.filter(n => n.stage === st).map(n => n.title + (n.kind === 'Hifz' ? ' (Hifz)' : '')).join('\n');
    const s = sheet(`<h3>Syllabus (Nisaab)</h3><div class="subt">One book per line. Add “(Hifz)” at the end for memorisation. These are the books a person completes to reach each level.</div>
      ${LEVELS.slice(1).map(st => `<div class="field"><label>To become ${st}</label><textarea class="input" id="ns-${st}" style="min-height:110px" placeholder="Book title">${esc(block(st))}</textarea></div>`).join('')}
      <button class="btn btn-navy btn-block" id="nsave">Save syllabus</button>`);
    s.querySelector('#nsave').onclick = async () => {
      const list = [];
      LEVELS.slice(1).forEach(st => s.querySelector('#ns-' + st).value.split('\n').map(x => x.trim()).filter(Boolean).forEach(line => {
        const h = /\(hifz\)\s*$/i.test(line); list.push({ stage: st, title: line.replace(/\(hifz\)\s*$/i, '').trim(), kind: h ? 'Hifz' : 'Reading' });
      }));
      try { await api('saveNisaab', { list }); s.remove(); toast('Syllabus saved'); renderTanzeem(); } catch (e) { toast(e.message); }
    };
  }

  // ---------- monthly report ----------
  const monthKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const defaultMonth = () => { const d = new Date(); if (d.getDate() <= 10) d.setMonth(d.getMonth() - 1); return monthKey(d); };
  const monthName = k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); };
  const RS_CLASS = { Submitted: 'st-good', Draft: 'st-new', 'Not started': 'st-late', New: 'st-late' };
  async function renderReports() {
    if (!hasPerm('reports')) { location.hash = '#/app'; return; }
    const parts = route().split('/');
    if (parts[3]) return renderReportForm(decodeURIComponent(parts[3]), parts[4] || defaultMonth());
    if (!isAdmin()) { location.hash = '#/app/report/' + encodeURIComponent(S.user.zone) + '/' + defaultMonth(); return; }
    S.repMonth = S.repMonth || defaultMonth();
    shell('Monthly Reports', 'Jaiza-e-Karkardagi', '<div class="spinner"></div>', '#/app');
    let j = { items: [], history: [] };
    try { j = await api('reports', { month: S.repMonth }); } catch (e) { toast(e.message); }
    const main = document.querySelector('.main');
    const done = j.items.filter(i => i.status === 'Submitted').length;
    main.innerHTML = `
      <div class="toolbar"><input class="input" type="month" id="rm" value="${esc(S.repMonth)}" style="max-width:220px"><div class="greet" style="margin:0;font-size:15px">${done}/${j.items.length} submitted</div></div>
      <div class="list">${j.items.map(i => `<a class="acard" style="display:block" href="#/app/report/${encodeURIComponent(i.zone)}/${S.repMonth}">
        <div class="row1"><div class="who"><b>${esc(i.zone)}</b><span>${i.submittedAt ? 'Submitted ' + esc(fmtDate(i.submittedAt)) + ' by ' + esc(i.submittedBy) : i.updatedAt ? 'Last saved ' + esc(ago(i.updatedAt)) : 'Not started yet'}</span></div>
        <span class="status ${RS_CLASS[i.status] || 'st-closed'}">${esc(i.status)}</span></div></a>`).join('')}</div>`;
    document.getElementById('rm').onchange = e => { S.repMonth = e.target.value; renderReports(); };
  }
  const RF = {
    manpower: { title: 'Manpower (Afradi Quwwat)', rows: [['arkan', 'Arkan'], ['umeedwaran', 'Umeedwaran'], ['rufaqa', 'Rufaqa'], ['karkunan', 'Karkunan']], cols: [['start', 'At start'], ['add', 'Added'], ['less', 'Decrease'], ['end', 'At end'], ['target', 'Monthly target']] },
    halqa: { title: 'Halqa-jaat (Circles)', rows: [['baqaida', 'Baqaida'], ['zaili', 'Zaili'], ['rabita', 'Rabita']], cols: [['count', 'Count'], ['add', 'Added'], ['less', 'Decrease'], ['end', 'At end'], ['active', 'Active']] },
    programs: { title: 'Planned activities', rows: [['ijtimaRufaqa', 'Ijtima-e-Rufaqa'], ['studyCircle', 'Study circle'], ['ijtimaKarkunan', 'Ijtima-e-Karkunan'], ['darsQuran', 'Dars-e-Quran']], cols: [['planned', 'Planned'], ['held', 'Held'], ['attendance', 'Avg. attendance']] }
  };
  const RL = {
    other: ['Other activities', [['dawatiWufood', 'Dawati wufood'], ['rawabitParty', 'Rawabit party'], ['shabBedari', 'Shab bedari'], ['nizamSalat', 'Nizam-us-Salat'], ['otherActivity', 'Any other activity']], 'text'],
    dawat: ['Outreach (Tausee-e-Dawat)', [['rawabitPlanned', 'Rawabit — planned'], ['rawabitCurrent', 'Rawabit — current'], ['rawabitMeetings', 'Rawabit — meetings'], ['studentMeetings', 'General students — meetings'], ['literature', 'Literature distributed']], 'number'],
    baitulmaal: ['Bait-ul-Maal', [['income', 'Income'], ['expense', 'Expense'], ['prevBalance', 'Previous balance / deficit'], ['balance', 'Current balance / deficit']], 'number'],
    library: ['Library', [['libraries', 'Number of libraries'], ['books', 'Total books'], ['added', 'Books added'], ['removed', 'Books removed'], ['issued', 'Books issued']], 'number'],
    diary: ['Roz-o-Shab Diary', [['umeedwaran', 'Umeedwaran who fill it'], ['rufaqa', 'Rufaqa who fill it']], 'number']
  };
  async function renderReportForm(zone, month) {
    shell('Monthly Report', zone + ' · ' + monthName(month), '<div class="spinner"></div>', isAdmin() ? '#/app/report' : '#/app');
    let j;
    try { j = await api('getReport', { zone, month }); } catch (e) { toast(e.message); return; }
    const r = j.report, d = r.data || {}, sg = j.suggested || { manpower: {} }, ro = !j.canEdit;
    const g = (sec, k, c) => d[sec] && d[sec][k] && d[sec][k][c] !== undefined ? d[sec][k][c] : '';
    const gl = (sec, k) => d[sec] && d[sec][k] !== undefined ? d[sec][k] : '';
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar"><input class="input" type="month" id="rmon" value="${esc(month)}" style="max-width:220px"><span class="status ${RS_CLASS[r.status] || 'st-closed'}">${esc(r.status === 'New' ? 'Not started' : r.status)}</span></div>
      ${r.comment ? `<div class="notice"><b>Nazim-e-Jamia:</b> ${esc(r.comment)}</div>` : ''}
      ${ro && r.status === 'Submitted' ? '<div class="notice">This report has been submitted. Ask Nazim-e-Jamia to reopen it if a change is needed.</div>' : ''}
      ${Object.keys(RF).map(sec => { const f = RF[sec]; return `<h3 class="h-sec">${f.title}</h3>
        ${sec === 'manpower' ? '<div class="hint" style="margin:-4px 2px 8px">“At end” is filled from the Tanzeem record; “At start” from last month’s report. Change them if needed.</div>' : ''}
        <div class="rt-wrap"><table class="rt"><tr><th></th>${f.cols.map(c => `<th>${c[1]}</th>`).join('')}</tr>
        ${f.rows.map(([k, l]) => `<tr><td>${l}</td>${f.cols.map(([c]) => `<td><input inputmode="numeric" data-s="${sec}" data-k="${k}" data-c="${c}" value="${esc(g(sec, k, c))}" ${ro ? 'disabled' : ''}>${sec === 'manpower' && c === 'end' && sg.manpower[k] && String(sg.manpower[k].end) !== String(g(sec, k, c)) ? `<small class="sug" data-fill="${k}">${sg.manpower[k].end} in record</small>` : ''}</td>`).join('')}</tr>`).join('')}
        </table></div>`; }).join('')}
      ${Object.keys(RL).map(sec => { const [t, fields, type] = RL[sec]; return `<h3 class="h-sec">${t}</h3><div class="acard rgrid">${fields.map(([k, l]) => `<div class="field"><label>${l}</label><input class="input" ${type === 'number' ? 'inputmode="numeric"' : ''} data-s="${sec}" data-k="${k}" value="${esc(gl(sec, k))}" ${ro ? 'disabled' : ''}></div>`).join('')}</div>`; }).join('')}
      <h3 class="h-sec">Comments (Tabsira)</h3>
      <textarea class="input" id="rcomm" ${ro ? 'disabled' : ''} placeholder="Overall review of the month, problems, plans">${esc(d.comments || '')}</textarea>
      ${!ro ? `<div class="actions" style="margin-top:14px"><button class="btn btn-call" id="rsave">Save draft</button><button class="btn btn-navy" id="rsub">${I.check} Submit report</button></div>` : ''}
      ${isAdmin() ? `<h3 class="h-sec">Nazim-e-Jamia's note</h3><textarea class="input" id="radm" placeholder="Feedback for the zone">${esc(r.comment || '')}</textarea>
        <div class="actions" style="margin-top:10px"><button class="btn btn-call" id="rnote">Save note</button>${r.status === 'Submitted' ? '<button class="btn btn-rm" id="rreopen">Reopen for changes</button>' : ''}</div>` : ''}`;
    document.getElementById('rmon').onchange = e => { location.hash = '#/app/report/' + encodeURIComponent(zone) + '/' + e.target.value; };
    main.querySelectorAll('[data-fill]').forEach(x => x.onclick = () => { const k = x.dataset.fill; main.querySelector(`[data-s="manpower"][data-k="${k}"][data-c="end"]`).value = sg.manpower[k].end; x.remove(); });
    const bm = k => main.querySelector(`[data-s="baitulmaal"][data-k="${k}"]`);
    ['income', 'expense', 'prevBalance'].forEach(k => { const el = bm(k); if (el) el.addEventListener('input', () => { const n = x => Number(bm(x).value) || 0; bm('balance').value = n('prevBalance') + n('income') - n('expense'); }); });
    const collect = () => {
      const data = { comments: document.getElementById('rcomm').value };
      main.querySelectorAll('[data-s]').forEach(el => {
        const s = el.dataset.s, k = el.dataset.k, c = el.dataset.c;
        data[s] = data[s] || {};
        if (c) { data[s][k] = data[s][k] || {}; data[s][k][c] = el.value.trim(); } else data[s][k] = el.value.trim();
      });
      return data;
    };
    const save = async submit => {
      if (submit && !window.confirm('Submit the ' + monthName(month) + ' report for ' + zone + '? You will not be able to change it after submitting.')) return;
      try { await api('saveReport', { zone, month, data: collect(), submit }); toast(submit ? 'Report submitted' : 'Draft saved'); renderReportForm(zone, month); } catch (e) { toast(e.message); }
    };
    const rs = document.getElementById('rsave'); if (rs) rs.onclick = () => save(false);
    const rb = document.getElementById('rsub'); if (rb) rb.onclick = () => save(true);
    const rn = document.getElementById('rnote'); if (rn) rn.onclick = async () => { try { await api('saveReport', { zone, month, comment: document.getElementById('radm').value }); toast('Note saved'); } catch (e) { toast(e.message); } };
    const rr = document.getElementById('rreopen'); if (rr) rr.onclick = async () => { try { await api('saveReport', { zone, month, reopen: true, comment: document.getElementById('radm').value }); toast('Reopened'); renderReportForm(zone, month); } catch (e) { toast(e.message); } };
  }

  // ---------- progress ----------
  async function renderProgress() {
    if (!(isAdmin() || S.user.role === 'zone')) { location.hash = '#/app'; return; }
    shell('Progress', isAdmin() ? 'All zones' : S.user.zone, '<div class="spinner"></div>', '#/app');
    let P = { zones: [] };
    try { P = await api('progress'); if (hasPerm('requests')) await fetchList(); } catch (e) { toast(e.message); }
    const Z = P.zones;
    const sum = f => Z.reduce((s, z) => s + f(z), 0);
    const units = sum(z => z.units.total), nazm = sum(z => z.units.nazm);
    const lateList = S.items.filter(isLate).slice(0, 6);
    const repCls = s => RS_CLASS[s] || 'st-closed';
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="kpis">
        <div class="kpi blue"><b>${pct(nazm, units)}%</b><span>Units with nazm</span></div>
        <div class="kpi green"><b>${sum(z => z.members.newIn30)}</b><span>New members (30 days)</span></div>
        <div class="kpi"><b>${sum(z => z.members.promotedIn30)}</b><span>Promotions (30 days)</span></div>
        <div class="kpi red"><b>${sum(z => z.members.noContact30)}</b><span>No contact in 30 days</span></div>
      </div>
      <details class="acard how"><summary>How progress is measured</summary>
        <ul>
          <li><b>Coverage</b> — share of departments and hostels where nazm is in place.</li>
          <li><b>Growth</b> — new Karkunan and promotions to Rafiq, Umeedwar and Rukn.</li>
          <li><b>Care</b> — every active member contacted at least once a month.</li>
          <li><b>Follow-up</b> — membership requests contacted, and how fast.</li>
          <li><b>Programs</b> — planned vs. held from the monthly report.</li>
          <li><b>Discipline</b> — monthly report submitted on time.</li>
        </ul></details>
      ${Z.map(z => { const lv = z.members.levels; return `<div class="acard pz">
        <div class="row1"><div class="who"><b>${esc(z.zone)}</b><span>${z.units.nazm}/${z.units.total} units with nazm · ${z.members.active} active members</span></div>
          <span class="status ${repCls(z.reports.lastMonth)}" title="${esc(monthName(z.reports.lastMonthKey))} report">${esc(monthName(z.reports.lastMonthKey).split(' ')[0])}: ${esc(z.reports.lastMonth)}</span></div>
        <div class="progress"><i style="width:${pct(z.units.nazm, z.units.total)}%"></i></div>
        <div class="pgrid">
          ${LEVELS.slice().reverse().map(l => `<div><b class="${LEVEL_CLASS[l]}t">${lv[l]}</b><span>${LEVEL_PLURAL[l]}</span></div>`).join('')}
          <div><b class="greent">+${z.members.newIn30}</b><span>New (30d)</span></div>
          <div><b>${z.members.promotedIn30}</b><span>Promoted (30d)</span></div>
          <div><b class="${z.members.noContact30 ? 'redt' : ''}">${z.members.noContact30}</b><span>Not contacted</span></div>
          <div><b>${z.requests.total ? pct(z.requests.contacted, z.requests.total) + '%' : '—'}</b><span>Requests contacted</span></div>
          <div><b>${z.requests.avgFirstContactH === null ? '—' : z.requests.avgFirstContactH < 48 ? z.requests.avgFirstContactH + 'h' : Math.round(z.requests.avgFirstContactH / 24) + 'd'}</b><span>Avg. first contact</span></div>
          <div><b class="${z.requests.overdue ? 'redt' : ''}">${z.requests.overdue}</b><span>Overdue requests</span></div>
          <div><b>${z.programs ? z.programs.held + '/' + z.programs.planned : '—'}</b><span>Programs held</span></div>
          <div><b>${z.members.inactive}</b><span>Inactive</span></div>
        </div>
        ${z.units.missing.length ? `<div class="miss"><span>No nazm yet:</span> ${z.units.missing.map(n => `<i>${esc(n.replace(' (KSK)', ''))}</i>`).join('')}</div>` : ''}
      </div>`; }).join('')}
      ${lateList.length ? `<h3 class="h-sec">Oldest uncontacted requests</h3><div class="list">${lateList.map(card).join('')}</div>` : ''}`;
    bindCards(main);
  }

  // ---------- embeds (website feed) ----------
  function embedHtml(it, compact) {
    const u = String(it.url || '');
    let m;
    if ((m = u.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/))) return `<iframe class="emb ig" src="https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed/${compact ? '' : 'captioned/'}" loading="lazy" allowtransparency="true" scrolling="no"></iframe>`;
    if ((m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/))) return `<iframe class="emb yt" src="https://www.youtube.com/embed/${m[1]}" loading="lazy" allowfullscreen></iframe>`;
    if (/facebook\.com|fb\.watch/.test(u)) { const vid = /\/videos?\/|\/reel\/|fb\.watch|watch\/?\?v=/.test(u); return `<iframe class="emb fb ${vid ? 'vid' : ''}" src="https://www.facebook.com/plugins/${vid ? 'video' : 'post'}.php?href=${encodeURIComponent(u)}&show_text=true&width=500" loading="lazy" scrolling="no" allowfullscreen></iframe>`; }
    if ((m = u.match(/tiktok\.com\/@[\w.]+\/(?:video|photo)\/(\d+)/))) return `<iframe class="emb tt" src="https://www.tiktok.com/embed/v2/${m[1]}" loading="lazy" allowfullscreen></iframe>`;
    if ((m = u.match(/(?:x|twitter)\.com\/\w+\/status\/(\d+)/))) return `<iframe class="emb xx" src="https://platform.twitter.com/embed/Tweet.html?id=${m[1]}" loading="lazy"></iframe>`;
    if ((m = u.match(/(activity|ugcPost|share)[:-](\d{15,})/))) return `<iframe class="emb li" src="https://www.linkedin.com/embed/feed/update/urn:li:${m[1]}:${m[2]}" loading="lazy"></iframe>`;
    if (it.platform === 'Image' || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u) || /drive\.google\.com/.test(u)) return `<img class="emb img" loading="lazy" src="${esc(imgUrl(u))}" alt="${esc(it.caption || '')}">`;
    return `<a class="emb link" href="${esc(u)}" target="_blank" rel="noopener">${I.ext}<span>${esc(it.caption || u)}</span></a>`;
  }
  // Landing page: "Latest activities" — every post the media team switched on, newest first, by page
  function feedSection() {
    const feed = S.site.feed || [];
    if (!feed.length) return '';
    const pages = [...new Set(feed.map(f => f.page).filter(Boolean))];
    const cur = pages.indexOf(S.feedPage) >= 0 ? S.feedPage : 'all';
    const list = feed.filter(f => cur === 'all' || f.page === cur);
    return `<section class="block" id="latest"><div class="wrap">
      <div class="eyebrow">Latest activities</div>
      <h2 class="h2">What's happening at Jamiat UET</h2>
      ${pages.length > 1 ? `<div class="chips" style="margin-top:14px">${[['all', 'All']].concat(pages.map(p => [p, p])).map(([k, l]) => `<button class="chip ${cur === k ? 'on' : ''}" data-fpg="${esc(k)}">${esc(l)}</button>`).join('')}</div>` : ''}
      <div class="feed" style="margin-top:14px">${list.map(f => `<figure class="fitem">${embedHtml(f)}${f.caption || f.tag || f.page ? `<figcaption>${f.page && cur === 'all' ? `<b>${esc(f.page)}</b> ` : ''}${f.tag ? `<b>${esc(f.tag)}</b> ` : ''}${esc(f.caption || '')}</figcaption>` : ''}</figure>`).join('')}</div>
    </div></section>`;
  }


  // ---------- events ----------
  const EV = { events: [], people: [], statuses: [], tab: 'events', event: 'all', status: 'all', zone: 'all', q: '', notMember: false, notMoved: false };
  const ST_P = { 'Not contacted': 'st-new', Contacted: 'st-contacted', Interested: 'st-contacted', Joined: 'st-good', 'Not interested': 'st-closed', 'No response': 'st-closed', 'Wrong number': 'st-closed' };
  async function renderEvents() {
    if (!(isAdmin() || hasPerm('requests'))) { location.hash = '#/app'; return; }
    shell('Events', isAdmin() ? 'Participants → Tanzeem' : S.user.zone, '<div class="spinner"></div>', '#/app');
    try { const [a] = await Promise.all([api('events'), loadMeta()]); EV.events = a.events || []; } catch (e) { toast(e.message); }
    drawEvents();
  }
  function drawEvents() {
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar">
        <div class="greet" style="flex:1;margin:0;font-size:15px">${EV.events.length} events · tap one to see who came</div>
        ${isAdmin() ? `<button class="btn btn-sm btn-blue" id="imp" style="flex:none">${I.download} Import list</button>` : ''}
      </div>
      <div id="evBody"></div>`;
    main.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { EV.tab = b.dataset.tab; drawEvents(); });
    const imp = document.getElementById('imp'); if (imp) imp.onclick = openImport;
    drawEventCards();
  }
  function drawEventCards() {
    const box = document.getElementById('evBody');
    if (!EV.events.length) { box.innerHTML = `<div class="empty">${I.star}<div>No events yet.${isAdmin() ? ' Tap “Import list” to add an Excel or Google Form sheet of participants.' : ''}</div></div>`; return; }
    const sorted = EV.events.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const totalPeople = EV.events.reduce((m, e) => Math.max(m, 0), 0);
    box.innerHTML = `<a class="acard evall" href="#/app/contacts"><div class="row1"><div class="ic">${I.users}</div><div class="who"><b>All participants</b><span>Everyone from every event who is not yet in Tanzeem — by zone</span></div><span class="go">›</span></div></a>
      <div class="list">${sorted.map(e => { const costPer = e.cost && e.joinedAfter ? Math.round(e.cost / e.joinedAfter) : 0; return `<div class="acard evc" data-ev="${esc(e.name)}">
        <div class="row1"><div class="who"><b>${esc(e.name)}</b><span>${e.date ? esc(fmtDate(e.date)) + ' · ' : ''}${e.people} people</span></div>${isAdmin() ? `<button class="btn btn-sm btn-call" data-eedit="${esc(e.name)}">Edit</button>` : ''}</div>
        <div class="chips" style="flex-wrap:wrap;margin:10px 0 0">${Object.keys(e.lists).map(l => `<span class="chip">${esc(l)}<span class="n">${e.lists[l]}</span></span>`).join('')}</div>
        <div class="pgrid" style="margin-top:12px">
          <div><b class="lv-at">${e.inTanzeem}</b><span>In Tanzeem</span></div>
          <div><b class="greent">${e.joinedAfter}</b><span>Joined after</span></div>
          <div><b>${e.applied}</b><span>Filled join form</span></div>
          <div><b>${pct(e.contacted, e.people)}%</b><span>Contacted</span></div>
          <div><b class="${e.people - e.contacted ? 'redt' : ''}">${e.people - e.contacted}</b><span>Not contacted</span></div>
          ${isAdmin() ? `<div><b>${e.girls}</b><span>Girls</span></div>` : ''}
          ${isAdmin() && e.cost ? `<div><b>${Math.round(e.cost / 1000)}k</b><span>Cost (PKR)</span></div><div><b>${costPer ? Math.round(costPer / 1000) + 'k' : '—'}</b><span>Cost per new member</span></div>` : ''}
        </div>
        <div class="progress" title="Converted to Tanzeem"><i style="width:${pct(e.inTanzeem, e.people)}%"></i></div>
      </div>`; }).join('')}</div>`;
    box.querySelectorAll('[data-ev]').forEach(c => c.onclick = e => { if (e.target.closest('[data-eedit]')) return; CL.zone = 'all'; CL.only = 'all'; location.hash = '#/app/contacts/' + encodeURIComponent(c.dataset.ev); });
    box.querySelectorAll('[data-eedit]').forEach(b => b.onclick = () => openEventEdit(EV.events.find(x => x.name === b.dataset.eedit)));
  }
  function evShort(n) { return n.replace(/\s*20\d\d\s*/, ' ').replace(/Engineers? Leadership Camp/i, 'ELC').trim(); }
  function drawPeople() {
    const box = document.getElementById('evBody');
    const zones = [...new Set(EV.people.map(p => p.zone).filter(Boolean))];
    const list = EV.people.filter(p => {
      if (EV.event !== 'all' && !p.parts.some(x => x.e === EV.event)) return false;
      if (EV.status !== 'all' && p.status !== EV.status) return false;
      if (EV.zone !== 'all' && p.zone !== EV.zone) return false;
      if (EV.notMember && p.member) return false;
      if (EV.notMoved && (p.moved || []).length) return false;
      if (EV.q && ![p.name, p.phone, p.reg, p.dept, p.hostel].join(' ').toLowerCase().includes(EV.q.toLowerCase())) return false;
      return true;
    }).sort((a, b) => (!!a.member - !!b.member) || b.parts.length - a.parts.length || a.name.localeCompare(b.name));
    const shown = list.slice(0, EV.limit || 60);
    box.innerHTML = `
      <div class="toolbar"><div class="search">${I.search}<input class="input" id="pq" placeholder="Search name, phone, reg. no." value="${esc(EV.q)}"></div></div>
      <div class="chips">${['all', ...EV.events.map(e => e.name)].map(n => `<button class="chip ${EV.event === n ? 'on' : ''}" data-pe="${esc(n)}">${n === 'all' ? 'All events' : esc(evShort(n))}</button>`).join('')}</div>
      <div class="chips"><button class="chip ${EV.notMember ? 'on' : ''}" id="nm">Not in Tanzeem</button>${isAdmin() ? `<button class="chip ${EV.notMoved ? 'on' : ''}" id="nmv">Not moved yet<span class="n">${EV.people.filter(p => !(p.moved || []).length && !p.member).length}</span></button>` : ''}${['all', ...EV.statuses].map(s => `<button class="chip ${EV.status === s ? 'on' : ''}" data-ps="${esc(s)}">${s === 'all' ? 'Any status' : esc(s)}</button>`).join('')}</div>
      ${isAdmin() && zones.length > 1 ? `<div class="chips">${['all', ...zones].map(z => `<button class="chip ${EV.zone === z ? 'on' : ''}" data-pz="${esc(z)}">${z === 'all' ? 'All zones' : esc(z)}</button>`).join('')}</div>` : ''}
      <div class="hint" style="text-align:left;margin:0 2px 10px">${list.length} people · people who came to more events are shown first</div>
      ${isAdmin() && list.some(p => canBlock(p) && !(p.moved || []).includes(p.zone) && !p.member) ? `<div class="actions" style="margin:0 0 12px"><button class="btn btn-call" id="bulkB">${I.send} Move all ${list.filter(p => canBlock(p) && !(p.moved || []).includes(p.zone) && !p.member).length} shown to their blocks</button>${list.some(p => p.hostel && !(p.moved || []).includes(hostelZoneOf(p)) && !p.member) ? `<button class="btn btn-call" id="bulkH">${I.send} Hostelites to Hostel Zone</button>` : ''}</div>` : ''}
      <div class="list">${shown.map(personCard).join('') || `<div class="empty">${I.users}<div>No one matches</div></div>`}</div>
      ${list.length > shown.length ? `<button class="btn btn-call btn-block" id="more" style="margin-top:12px">Show more (${list.length - shown.length})</button>` : ''}`;
    box.querySelectorAll('[data-pe]').forEach(b => b.onclick = () => { EV.event = b.dataset.pe; EV.limit = 60; drawPeople(); });
    box.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => { EV.status = b.dataset.ps; drawPeople(); });
    box.querySelectorAll('[data-pz]').forEach(b => b.onclick = () => { EV.zone = b.dataset.pz; drawPeople(); });
    document.getElementById('nm').onclick = () => { EV.notMember = !EV.notMember; drawPeople(); };
    const nmv = document.getElementById('nmv'); if (nmv) nmv.onclick = () => { EV.notMoved = !EV.notMoved; drawPeople(); };
    box.querySelectorAll('[data-mv]').forEach(b => b.onclick = e => { e.stopPropagation(); const p = EV.people.find(x => x.pid === b.dataset.pid); if (b.dataset.mv === 'hostel' && !p.hostel) return openPerson(p); movePeople([p], b.dataset.mv); });
    const bulk = async (to, f) => { const ps = list.filter(f); if (!ps.length || !window.confirm('Move ' + ps.length + ' people? Their Zone Nazims will see them in their list.')) return; await movePeople(ps, to); };
    const bb = document.getElementById('bulkB'); if (bb) bb.onclick = () => bulk('block', p => canBlock(p) && !(p.moved || []).includes(p.zone) && !p.member);
    const bh = document.getElementById('bulkH'); if (bh) bh.onclick = () => bulk('hostel', p => p.hostel && !(p.moved || []).includes(hostelZoneOf(p)) && !p.member);
    const more = document.getElementById('more'); if (more) more.onclick = () => { EV.limit = (EV.limit || 60) + 60; drawPeople(); };
    box.querySelectorAll('[data-pp]').forEach(c => c.onclick = e => { if (!e.target.closest('a')) openPerson(EV.people.find(p => p.pid === c.dataset.pp)); });
    const q = document.getElementById('pq');
    q.oninput = () => { EV.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; drawPeople(); const n = document.getElementById('pq'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
  }
  const canBlock = p => realZones().includes(p.zone) && p.zone !== 'Hostel Zone';
  const hostelZoneOf = p => { const u = ((S.meta && S.meta.units) || []).find(x => x.name === p.hostel); return u ? u.zone : 'Hostel Zone'; };
  async function movePeople(ps, to, hostel, after) {
    try {
      let n = 0;
      for (let i = 0; i < ps.length; i += 200) { const j = await api('movePeople', { pids: ps.slice(i, i + 200).map(p => p.pid), to, hostel }); n += j.moved; }
      ps.forEach(p => {
        p.moved = p.moved || [];
        if (to === 'block' && canBlock(p) && !p.moved.includes(p.zone)) p.moved.push(p.zone);
        if (to === 'hostel') { if (hostel) p.hostel = hostel; const hz = hostelZoneOf(p); if (p.hostel && !p.moved.includes(hz)) p.moved.push(hz); }
        if (to.indexOf('remove:') === 0) p.moved = p.moved.filter(z => z !== to.slice(7));
      });
      toast(n + (n === 1 ? ' person' : ' people') + ' moved'); (after || drawPeople)();
    } catch (e) { toast(e.message); }
  }
  function moveBtns(p) {
    if (!isAdmin() || p.member) return '';
    const mv = p.moved || [], out = [];
    if (canBlock(p) && !mv.includes(p.zone)) out.push(`<button class="btn btn-mv" data-mv="block" data-pid="${esc(p.pid)}">${I.send} Move to ${esc(p.zone)}</button>`);
    if ((p.campus || '').match(/ksk|kala|kaku/i) || p.zone === 'KSK Campus') { /* KSK hostels are inside the KSK zone */ }
    else if (!mv.includes(p.hostel ? hostelZoneOf(p) : 'Hostel Zone') && p.zone !== 'Girls' && p.zone !== 'Others') out.push(`<button class="btn btn-mv h" data-mv="hostel" data-pid="${esc(p.pid)}">${I.send} Move to Hostel Zone${p.hostel ? ' · ' + esc(p.hostel) : ''}</button>`);
    return out.length ? `<div class="actions mvrow">${out.join('')}</div>` : '';
  }
  function personCard(p) {
    return `<div class="acard" data-pp="${esc(p.pid)}" style="cursor:pointer">
      <div class="row1"><div class="avatar ${p.member ? LEVEL_CLASS[p.member.level] : ''}">${esc(initials(p.name))}</div>
        <div class="who"><b>${esc(p.name || 'No name')}</b><span>${esc([p.dept, p.reg, p.hostel].filter(Boolean).join(' · '))}</span></div>
        ${p.member ? `<span class="status lvpill ${LEVEL_CLASS[p.member.level]}">${esc(p.member.level)}</span>` : `<span class="status ${ST_P[p.status] || 'st-closed'}">${esc(p.status)}</span>`}</div>
      <div class="tags">${p.parts.map(x => `<span>${esc(evShort(x.e))} · ${esc(x.l)}${x.d ? ' <i>(' + esc(x.d) + ')</i>' : ''}</span>`).join('')}${p.app ? `<span class="t-app">Filled join form · ${esc(p.app.status)}</span>` : ''}</div>
      ${isAdmin() && !p.member ? `<div class="moved">${(p.moved || []).length ? 'Moved to: ' + p.moved.map(z => `<b>${esc(z)}</b>`).join(' + ') : `<span>Not moved yet · belongs to <b>${esc(p.zone || '—')}</b></span>`}</div>` : ''}
      ${p.note ? `<div class="inote">${esc(p.note)}</div>` : ''}
      ${moveBtns(p)}
      ${p.phone && !p.member ? `<div class="actions"><a class="btn btn-call ib" aria-label="Call" href="tel:${esc(p.phone)}">${I.phone}<span class="bl">Call</span></a><a class="btn btn-wa ib" aria-label="WhatsApp" href="${waLink(p.phone)}" target="_blank" rel="noopener">${I.wa}<span class="bl">WhatsApp</span></a>${svBtn(p)}</div>` : ''}
    </div>`;
  }
  function openPerson(p, after) {
    after = after || drawPeople;
    let chosen = p.status;
    const s = sheet(`<h3>${esc(p.name)}</h3><div class="subt">${esc([p.reg, p.phone, p.email].filter(Boolean).join(' · '))}</div>
      <div class="tags" style="margin-bottom:12px">${p.parts.map(x => `<span>${esc(x.e)} · ${esc(x.l)}${x.d ? ' (' + esc(x.d) + ')' : ''}</span>`).join('')}</div>
      ${p.member ? `<div class="notice">Already in Tanzeem as <b>${esc(p.member.level)}</b> (${esc(p.member.status)}).</div>` : ''}
      ${p.app ? `<div class="notice">Also filled the membership form — request ${esc(p.app.id)} is “${esc(p.app.status)}”.</div>` : ''}
      <div class="field"><label>Status</label><div class="opts">${EV.statuses.map(st => `<button class="opt ${st === chosen ? 'on' : ''}" data-st="${esc(st)}">${esc(st)}</button>`).join('')}</div></div>
      ${!isAdmin() && !p.member && !(p.moved || []).includes('Hostel Zone') && S.user.zone !== 'Hostel Zone' && S.user.zone !== 'KSK Campus' ? `<div class="field"><label>Hostel (if he lives in one)</label><div style="display:flex;gap:8px"><select class="input" id="phs"><option value="">Choose hostel</option>${((S.meta && S.meta.units) || []).filter(u => u.type === 'Hostel' && u.campus !== 'KSK').map(u => `<option ${u.name === p.hostel ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select><button class="btn btn-mv h" id="pmh" style="flex:none">Move to Hostel Zone</button></div></div>` : ''}
      ${isAdmin() && !p.member ? `<div class="field"><label>Department's block</label>${sel('pzn', zoneOrder(), p.zone)}</div>
        ${(p.moved || []).length ? `<div class="field"><label>Also shared with</label><div class="opts">${p.moved.map(z => `<button class="opt on" data-unmv="${esc(z)}">${esc(z)} ✕</button>`).join('')}</div></div>` : ''}
        <div class="field"><label>Hostel</label><div style="display:flex;gap:8px"><select class="input" id="phs"><option value="">Day scholar / not known</option>${((S.meta && S.meta.units) || []).filter(u => u.type === 'Hostel' && u.campus !== 'KSK').map(u => `<option ${u.name === p.hostel ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select><button class="btn btn-mv h" id="pmh" style="flex:none">Move to Hostel Zone</button></div></div>` : ''}
      <div class="field"><label>Notes</label><textarea class="input" id="pn">${esc(p.note || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="ps">Save</button>
      ${!p.member && hasPerm('tanzeem') ? `<button class="btn btn-block" style="background:var(--green-soft);color:var(--green);margin-top:10px" id="ptz">${I.users} Move to Tanzeem</button>` : ''}`);
    s.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { chosen = b.dataset.st; s.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelector('#ps').onclick = async () => {
      const z = s.querySelector('#pzn');
      try { await api('updatePerson', { pid: p.pid, status: chosen, note: s.querySelector('#pn').value, zone: z ? z.value : '' }); Object.assign(p, { status: chosen, note: s.querySelector('#pn').value, zone: z ? z.value : p.zone }); s.remove(); toast('Saved'); after(); } catch (e) { toast(e.message); }
    };
    const pmb = s.querySelector('#pmb'); if (pmb) pmb.onclick = async () => { const z = s.querySelector('#pzn'); if (z && z.value !== p.zone) { await api('updatePerson', { pid: p.pid, zone: z.value }); p.zone = z.value; } s.remove(); movePeople([p], 'block', '', after); };
    const pmh = s.querySelector('#pmh'); if (pmh) pmh.onclick = () => { const h = s.querySelector('#phs').value; if (!h) return toast('Choose the hostel first'); s.remove(); movePeople([p], 'hostel', h, after); };
    s.querySelectorAll('[data-unmv]').forEach(b => b.onclick = () => { if (!window.confirm('Remove from ' + b.dataset.unmv + '?')) return; s.remove(); movePeople([p], 'remove:' + b.dataset.unmv, '', after); });
    const ptz = s.querySelector('#ptz'); if (ptz) ptz.onclick = () => { s.remove(); toTanzeem(p, after); };
  }
  function openEventEdit(e) {
    const s = sheet(`<h3>${esc(e.name)}</h3><div class="subt">Cost is only visible to Nazim-e-Jamia and is used for cost per new member.</div>
      <div class="field"><label>Event name</label><input class="input" id="en" value="${esc(e.name)}"></div>
      <div class="two"><div class="field"><label>Date</label><input class="input" type="date" id="ed" value="${esc(isoDay(e.date))}"></div>
        <div class="field"><label>Total cost (PKR)</label><input class="input" inputmode="numeric" id="ec" value="${esc(e.cost || '')}"></div></div>
      <div class="field"><label>Notes</label><textarea class="input" id="eno">${esc(e.notes || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="es">Save</button>`);
    s.querySelector('#es').onclick = async () => {
      try { await api('saveEvent', { original: e.name, name: s.querySelector('#en').value, date: s.querySelector('#ed').value, cost: s.querySelector('#ec').value, notes: s.querySelector('#eno').value }); s.remove(); toast('Saved'); renderEvents(); } catch (er) { toast(er.message); }
    };
  }
  // ----- Excel import -----
  function loadXlsx() {
    if (window.XLSX) return Promise.resolve();
    return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'; sc.onload = res; sc.onerror = () => rej(new Error('Could not load the Excel reader')); document.head.appendChild(sc); });
  }
  const COLS = [['name', 'Name', /full ?name|^name$|^naam|student name/i, /father|email|team|reference/i], ['phone', 'Phone / WhatsApp', /whats|phone|contact|mobile|cell/i, /reg|roll|reference/i],
    ['reg', 'Registration no.', /reg|roll/i, /referral|reference|fee|send|payment/i], ['email', 'Email', /e-?mail/i], ['campus', 'Campus', /campus/i], ['gender', 'Gender', /gender|male/i],
    ['dept', 'Department', /depart|dept/i, /reg/i], ['hostel', 'Hostel', /hostel|hall/i], ['detail', 'Extra detail (e.g. competition)', /competition|team you|games|role/i]];
  async function openImport() {
    const s = sheet(`<h3>Import a participants list</h3><div class="subt">Excel (.xlsx) or CSV — e.g. a Google Form responses sheet. People already in the app are matched by registration number or phone, so nobody is repeated.</div>
      <input type="file" id="xf" accept=".xlsx,.xls,.csv" class="input">
      <div id="xbody"></div>`);
    s.querySelector('#xf').onchange = async ev => {
      const f = ev.target.files[0]; if (!f) return;
      const body = s.querySelector('#xbody'); body.innerHTML = '<div class="spinner"></div>';
      try {
        await loadXlsx();
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true });
        const sheets = wb.SheetNames.filter(n => (XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, blankrows: false }) || []).length > 1);
        const guessList = /ambassador/i.test(f.name) ? 'Ambassadors' : /competition/i.test(f.name) ? 'Competitions' : /talent/i.test(f.name) ? 'Talent Award' : /fiesta|registration/i.test(f.name) ? 'Registration' : 'Participants';
        const draw = sn => {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, blankrows: false, raw: false, defval: '' });
          const head = (rows[0] || []).map(h => String(h).trim()), data = rows.slice(1).filter(r => r.some(c => String(c).trim()));
          const det = {}; COLS.forEach(([k, , re, ex]) => { const i = head.findIndex((h, j) => re.test(h) && !(ex && ex.test(h)) && !Object.values(det).includes(j)); det[k] = i; });
          const evOpts = EV.events.map(e => e.name);
          body.innerHTML = `
            ${sheets.length > 1 ? `<div class="field"><label>Sheet</label>${sel('xs', sheets, sn)}</div>` : ''}
            <div class="field"><label>Event</label>${sel('xe', [...evOpts, ['__new', '+ New event']], evOpts[0] || '__new')}</div>
            <div id="xnew" class="two"><div class="field"><label>New event name</label><input class="input" id="xen" placeholder="e.g. Welcome Party 2026"></div><div class="field"><label>Date</label><input class="input" type="date" id="xed"></div></div>
            <div class="field"><label>This list is</label><input class="input" id="xl" value="${esc(guessList)}" placeholder="e.g. Registration, Ambassadors, Attendance"></div>
            <div class="ug" style="padding-left:0">Columns (detected automatically — fix if wrong)</div>
            <div class="rgrid">${COLS.map(([k, l]) => `<div class="field"><label>${l}</label><select class="input" data-col="${k}"><option value="-1">—</option>${head.map((h, i) => `<option value="${i}" ${det[k] === i ? 'selected' : ''}>${esc(h || 'Column ' + (i + 1))}</option>`).join('')}</select></div>`).join('')}</div>
            <div class="hint" style="text-align:left">${data.length} rows found. First: ${esc((data[0] || []).slice(0, 5).join(' · '))}</div>
            <button class="btn btn-navy btn-block" id="xgo" style="margin-top:10px">Import ${data.length} rows</button>`;
          const xe = body.querySelector('#xe'), xn = body.querySelector('#xnew'); const sync = () => xn.style.display = xe.value === '__new' ? '' : 'none'; xe.onchange = sync; sync();
          const xs = body.querySelector('#xs'); if (xs) xs.onchange = () => draw(xs.value);
          body.querySelector('#xgo').onclick = async () => {
            const map = {}; body.querySelectorAll('[data-col]').forEach(x => map[x.dataset.col] = +x.value);
            if (map.name < 0 && map.phone < 0 && map.reg < 0) return toast('Pick at least the name, phone or registration column');
            const isNew = xe.value === '__new', event = isNew ? body.querySelector('#xen').value.trim() : xe.value;
            if (!event) return toast('Please name the event');
            const out = data.map(r => { const o = {}; Object.keys(map).forEach(k => { if (map[k] >= 0) o[k] = String(r[map[k]] == null ? '' : r[map[k]]).trim(); }); return o; });
            const b = body.querySelector('#xgo'); b.disabled = true; b.textContent = 'Importing…';
            try {
              let added = 0, merged = 0;
              for (let i = 0; i < out.length; i += 150) { const j = await api('importEvent', { event, date: isNew ? body.querySelector('#xed').value : '', list: body.querySelector('#xl').value, rows: out.slice(i, i + 150) }); added += j.added; merged += j.merged; }
              s.remove(); toast(`Imported: ${added} new people, ${merged} already known`); renderEvents();
            } catch (e) { toast(e.message); b.disabled = false; b.textContent = 'Import'; }
          };
        };
        draw(sheets[0] || wb.SheetNames[0]);
      } catch (e) { body.innerHTML = `<div class="notice">${esc(e.message)}</div>`; }
    };
  }



  // ---------- save to phone contacts ----------
  // Name formula: "Full Name CS-26 KSK UET J" (KSK only for KSK campus); no reg → "Full Name UET J"
  const isKskP = o => o && (o.zone === 'KSK Campus' || /ksk|kala|kaku|new campus/i.test(o.campus || '') || /\(KSK\)/.test(o.dept || '') || /\(KSK\)/.test(o.hostel || ''));
  function regTag(reg) {
    const u = String(reg || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
    let m = u.match(/^(\d{2,4})\s*(?:S\s+)?([A-Z]+)\s*\d+/), yr, code;
    if (m) { yr = m[1]; code = m[2]; if (code.length > 2 && /^\d{2,4}[\s-]*s[A-Z]/.test(String(reg).trim())) code = code.slice(1); }
    else { m = u.match(/^([A-Z]+)\s*(\d{4})\s*\d+/); if (m) { code = m[1]; yr = m[2]; } }
    return code && yr ? code + '-' + yr.slice(-2) : '';
  }
  function contactName(o) {
    const nm = String(o.name || '').replace(/\s+/g, ' ').trim();
    return [nm, regTag(o.reg), isKskP(o) ? 'KSK' : '', 'UET J'].filter(Boolean).join(' ');
  }
  const intlPh = ph => { let d = String(ph || '').replace(/\D/g, ''); if (d.length === 10 && d[0] === '3') d = '92' + d; else if (d[0] === '0') d = '92' + d.slice(1); return d ? '+' + d : ''; };
  const vEsc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m);
  const vcard = o => ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + vEsc(contactName(o)), 'N:' + vEsc(contactName(o)) + ';;;;', 'TEL;TYPE=CELL:' + intlPh(o.phone), 'END:VCARD'].join('\r\n');
  function dlVcf(list, fname) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([list.map(vcard).join('\r\n') + '\r\n'], { type: 'text/vcard' }));
    a.download = fname.replace(/[^\w .-]+/g, ' ').trim() + '.vcf'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function saveContact(o) {
    if (!o || !o.phone) return toast('No phone number');
    if (/Android/i.test(navigator.userAgent)) {
      location.href = 'intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/contact;S.name=' + encodeURIComponent(contactName(o)) + ';S.phone=' + encodeURIComponent(o.phone) + ';i.phone_type=2;end';
    } else dlVcf([o], contactName(o));
  }
  function saveAll(list, fname) {
    list = (list || []).filter(o => o.phone);
    if (!list.length) return toast('No phone numbers in this list');
    dlVcf(list, fname); markSaved(list); toast(list.length + ' contacts — open the downloaded file to save them all');
  }
  const phK = p => String(p || '').replace(/\D/g, '').slice(-10);
  const savedSet = () => { try { return JSON.parse(localStorage.getItem('uj_saved') || '{}'); } catch (e) { return {}; } };
  const isSaved = p => !!savedSet()[phK(p)];
  const markSaved = list => { const o = savedSet(); list.forEach(x => { const k = phK(x.phone); if (k) o[k] = 1; }); try { localStorage.setItem('uj_saved', JSON.stringify(o)); } catch (e) { } };
  const svBtn = (o, cls) => o.phone && !isSaved(o.phone) ? `<button class="${cls || 'btn btn-sv ib'}" aria-label="Save contact" data-vc="${esc(JSON.stringify({ name: o.name, phone: o.phone, reg: o.reg, zone: o.zone, campus: o.campus, dept: o.dept, hostel: o.hostel }))}">${I.uplus}<span class="bl">${cls === 'mb s' ? 'Save' : 'Save contact'}</span></button>` : '';
  document.addEventListener('click', e => { const b = e.target.closest('[data-vc]'); if (!b) return; e.preventDefault(); e.stopPropagation(); try { const o = JSON.parse(b.dataset.vc); saveContact(o); markSaved([o]); if (b.classList.contains('mb')) { b.outerHTML = `<span class="mb done">${I.check}<span>Saved</span></span>`; } } catch (x) { toast('Could not open contact'); } }, true);
  // ---------- Bait-ul-Maal (finance) ----------
  const FN = { tab: 'ayanat', q: '', aq: '', type: 'All', d: null };
  const rs = n => 'Rs ' + Number(n || 0).toLocaleString('en-US');
  const MAD_UR = { Khusoosi: 'خصوصی', Mahana: 'ماہانہ', Umoomi: 'عمومی', Event: 'ایونٹ' };
  const UR_MONTHS = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
  const UR_N = ('ایک دو تین چار پانچ چھ سات آٹھ نو دس گیارہ بارہ تیرہ چودہ پندرہ سولہ سترہ اٹھارہ انیس بیس اکیس بائیس تئیس چوبیس پچیس چھبیس ستائیس اٹھائیس انتیس تیس اکتیس بتیس تینتیس چونتیس پینتیس چھتیس سینتیس اڑتیس انتالیس چالیس اکتالیس بیالیس تینتالیس چوالیس پینتالیس چھیالیس سینتالیس اڑتالیس انچاس پچاس اکیاون باون ترپن چون پچپن چھپن ستاون اٹھاون انسٹھ ساٹھ اکسٹھ باسٹھ ترسٹھ چونسٹھ پینسٹھ چھیاسٹھ سڑسٹھ اڑسٹھ انہتر ستر اکہتر بہتر تہتر چوہتر پچہتر چھہتر ستتر اٹھہتر اناسی اسی اکیاسی بیاسی تراسی چوراسی پچاسی چھیاسی ستاسی اٹھاسی نواسی نوے اکانوے بانوے ترانوے چورانوے پچانوے چھیانوے ستانوے اٹھانوے ننانوے').split(' ');
  function urduWords(n) {
    n = Math.floor(Number(n) || 0); if (!n) return 'صفر';
    const out = [], part = (v, w) => { if (v) out.push(UR_N[v - 1] + ' ' + w); };
    part(Math.floor(n / 10000000), 'کروڑ'); n %= 10000000;
    part(Math.floor(n / 100000), 'لاکھ'); n %= 100000;
    part(Math.floor(n / 1000), 'ہزار'); n %= 1000;
    part(Math.floor(n / 100), 'سو'); n %= 100;
    if (n) out.push(UR_N[n - 1]);
    return out.join(' ') + ' صرف';
  }
    // ---------- Expenses (every account can add) ----------
  const CAT_IC = { Khana: '🍽️', Petrol: '⛽', Stationary: '✏️', Printing: '🖨️', Repairing: '🔧', Transport: '🚌', Mutafarriqat: '📦' };
  const EX_CLS = { Pending: 'st-new', Approved: 'st-contacted', Paid: 'st-good', Rejected: 'st-closed' };
  const EXQ = { mine: [], cats: [], events: [] };
  async function renderExpense() {
    shell('Add expense', 'Your expenses & their status', '<div class="spinner"></div>', '#/app');
    try { const j = await api('myExpenses'); EXQ.mine = j.expenses || []; EXQ.cats = j.cats || []; EXQ.events = j.events || []; } catch (e) { toast(e.message); }
    drawMyExpenses();
  }
  function drawMyExpenses() {
    const main = document.querySelector('.main'), L = EXQ.mine;
    const pend = L.filter(e => e.status === 'Pending' || e.status === 'Approved').reduce((t, e) => t + e.amount, 0);
    main.innerHTML = `<button class="btn btn-blue btn-block" id="exAdd" style="padding:15px">${I.plus} Add an expense</button>
      <div class="hint" style="text-align:left;margin:8px 4px 4px">Spent money for Jamiat work? Add it here with the bill photo. The finance team approves it and pays you back.</div>
      ${pend ? `<div class="kpis" style="margin-top:12px"><div class="kpi"><b>${rs(pend)}</b><span>Waiting to be paid to you</span></div></div>` : ''}
      ${L.length ? `<div class="mhead"><span>Your expenses</span></div><div class="rows">${L.map(e => exRow(e, true)).join('')}</div>` : `<div class="empty">${I.wallet}<div>No expenses added yet</div></div>`}`;
    document.getElementById('exAdd').onclick = () => openExpense(null, {}, async () => { const j = await api('myExpenses'); EXQ.mine = j.expenses || []; drawMyExpenses(); });
    main.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => openExpenseCard(L.find(e => e.id === b.dataset.ex), async () => { const j = await api('myExpenses'); EXQ.mine = j.expenses || []; drawMyExpenses(); }));
  }
  function exRow(e, mine) {
    const d = e.date ? new Date(e.date) : null;
    return `<button class="frow" data-ex="${esc(e.id)}"><span class="av ex">${CAT_IC[e.cat] || '💸'}</span>
      <span class="tx"><b>${esc(e.desc)}</b><small>${esc(e.cat)}${mine ? '' : ' · ' + esc(e.byName)}${d ? ' · ' + d.getDate() + ' ' + d.toLocaleString('en-US', { month: 'short' }) : ''}${e.event ? ' · ' + esc(e.event) : ''}</small></span>
      <span class="amtc"><b>${rs(e.amount)}</b><span class="status ${EX_CLS[e.status]}">${e.status === 'Approved' ? 'To pay' : esc(e.status)}</span></span></button>`;
  }
  function openExpense(e, pre, after) {
    const fin = hasPerm('finance'), cats = (FN.d && FN.d.cats) || EXQ.cats, events = ((FN.d && FN.d.events) || []).filter(x => x.status !== 'Closed').map(x => x.name).concat(EXQ.events).filter((x, i, a) => a.indexOf(x) === i);
    let cat = e ? e.cat : pre.cat || '', photos = [], mode = pre.mode || (fin ? 'Approved' : 'Pending');
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const s = sheet(`<h3>${e ? 'Edit expense' : 'Add an expense'}</h3>
      <label class="lbl2">Category</label>
      <div class="catgrid">${cats.map(c => `<button class="catb ${cat === c ? 'on' : ''}" data-c="${c}"><span>${CAT_IC[c] || '💸'}</span>${c}</button>`).join('')}</div>
      <div class="field" style="margin-top:12px"><label>Amount (Rs)</label><input class="input" id="xa" inputmode="numeric" value="${e ? e.amount : ''}"></div>
      <div class="field"><label>What was it for?</label><input class="input" id="xd" value="${esc(e ? e.desc : '')}" placeholder="e.g. Banner printing for dars"></div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div class="field"><label>Date</label><input class="input" type="date" id="xdt" value="${e && e.date ? e.date.slice(0, 10) : today}"></div>
        <div class="field"><label>Event (if any)</label><select class="input" id="xe"><option value="">None</option>${events.map(n => `<option ${((e && e.event) || pre.event) === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div></div>
      <div class="field"><label>Bill / receipt photo</label><input class="input" type="file" id="xp" accept="image/*" multiple>${e && e.photos.length ? `<div class="hint" style="text-align:left">${e.photos.length} photo saved</div>` : ''}</div>
      ${fin && !e ? `<label class="lbl2">Status</label><div class="seg" id="xm">${[['Pending', 'Needs approval'], ['Approved', 'Approved'], ['Paid', 'Already paid']].map(([k, l]) => `<button class="${mode === k ? 'on' : ''}" data-m="${k}">${l}</button>`).join('')}</div>` : ''}
      <button class="btn btn-blue btn-block" id="xsv">${e ? 'Save' : 'Add expense'}</button>`);
    const $ = id => s.querySelector('#' + id);
    s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; s.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; s.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); });
    $('xp').onchange = async () => { photos = await Promise.all([...$('xp').files].map(async f => ({ name: f.name, mime: 'image/jpeg', data: await shrinkImage(f) }))); };
    $('xsv').onclick = async () => {
      const b = $('xsv'); b.disabled = true; b.textContent = 'Saving…';
      try {
        await api('addExpense', { expense: { id: e ? e.id : '', cat, amount: $('xa').value, desc: $('xd').value, date: $('xdt').value, event: $('xe').value, photos, approved: mode === 'Approved', paid: mode === 'Paid' } });
        s.remove(); toast(e ? 'Saved' : fin ? 'Expense added' : 'Expense sent to the finance team'); if (after) await after();
      } catch (x) { toast(x.message); b.disabled = false; b.textContent = 'Save'; }
    };
  }
  function openExpenseCard(e, after) {
    if (!e) return;
    const fin = hasPerm('finance'), mine = e.by === S.user.username;
    const act = fin ? ({
      Pending: `<button class="btn btn-wa" data-st="Approved">${I.check}Approve</button><button class="btn btn-rm" data-st="Rejected">${I.trash}Reject</button>`,
      Approved: `<button class="btn btn-wa" data-st="Paid">${I.wallet}Mark paid</button><button class="btn btn-sv" data-st="Pending">Undo</button>`,
      Paid: `<button class="btn btn-sv" data-st="Approved">Not paid yet</button>`,
      Rejected: `<button class="btn btn-sv" data-st="Pending">Reopen</button>`
    })[e.status] : '';
    const s = sheet(`<div class="shead"><span class="av big ex">${CAT_IC[e.cat] || '💸'}</span><div style="flex:1;min-width:0"><h3>${rs(e.amount)}</h3><div class="subt" style="margin:0">${esc(e.cat)} · ${esc(fdate(e.date))}</div></div><span class="status ${EX_CLS[e.status]}">${e.status === 'Approved' ? 'To pay' : esc(e.status)}</span></div>
      <div class="inote" style="margin:10px 0">${esc(e.desc)}</div>
      <div class="kv2"><span>Spent by</span><b>${esc(e.byName)}${e.unit ? ' · ' + esc(e.unit) : e.zone ? ' · ' + esc(e.zone) : ''}</b>${e.event ? `<span>Event</span><b>${esc(e.event)}</b>` : ''}
        ${e.approvedBy ? `<span>Approved by</span><b>${esc(e.approvedBy)} · ${esc(fdate(e.approvedAt))}</b>` : ''}${e.paidBy ? `<span>Paid</span><b>${esc(e.paidVia || '')} by ${esc(e.paidBy)} · ${esc(fdate(e.paidAt))}</b>` : ''}${e.note ? `<span>Note</span><b>${esc(e.note)}</b>` : ''}</div>
      ${act ? `<div class="ibar">${act}</div>` : ''}
      <div class="ibar">${e.photos.length ? `<button class="btn btn-call" id="xph">${I.media}Bill photo</button>` : ''}${fin || (mine && e.status === 'Pending') ? `<button class="btn btn-sv" id="xed">${I.file}Edit</button><button class="btn btn-sv" id="xdl">${I.trash}Remove</button>` : ''}</div>
      ${!e.photos.length ? '<div class="hint" style="text-align:left">No bill photo attached.</div>' : ''}`);
    s.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => {
      const st = b.dataset.st; let note, paidVia;
      if (st === 'Rejected') { note = window.prompt('Why is this not approved?'); if (!note) return; }
      if (st === 'Paid') {
        const k = sheet(`<h3>How was it paid?</h3><div class="subt">${rs(e.amount)} to ${esc(e.byName)}</div><div class="ibar" style="flex-wrap:wrap">${['Cash', 'JazzCash', 'Easypaisa', 'Bank'].map(v => `<button class="btn btn-sv" data-v="${v}" style="flex:1 1 40%">${v}</button>`).join('')}</div>`);
        paidVia = await new Promise(r => { k.querySelectorAll('[data-v]').forEach(x => x.onclick = () => { k.remove(); r(x.dataset.v); }); k.onclick = ev => { if (ev.target === k) { k.remove(); r(null); } }; });
        if (!paidVia) return;
      }
      try { await api('expenseStatus', { id: e.id, status: st, note, paidVia }); s.remove(); toast({ Approved: 'Approved', Paid: 'Marked paid', Rejected: 'Rejected', Pending: 'Back to pending' }[st]); if (after) await after(); } catch (x) { toast(x.message); }
    });
    const ph = s.querySelector('#xph'); if (ph) ph.onclick = async () => { const k = sheet(`<h3>Bill photo</h3><div id="phx"><div class="spinner"></div></div>`); const out = []; for (const id of e.photos) { try { out.push((await api('expPhoto', { id })).data); } catch (x) { toast(x.message); } } k.querySelector('#phx').innerHTML = out.map(u => `<img src="${u}" alt="" style="width:100%;border-radius:10px;margin-bottom:8px">`).join(''); };
    const ed = s.querySelector('#xed'); if (ed) ed.onclick = () => { s.remove(); openExpense(e, {}, after); };
    const dl = s.querySelector('#xdl'); if (dl) dl.onclick = async () => { if (!window.confirm('Remove this expense?')) return; try { await api('deleteExpense', { id: e.id }); s.remove(); toast('Removed'); if (after) await after(); } catch (x) { toast(x.message); } };
  }
  function drawExpenses(box, D) {
    const E = D.expenses, F = FN.ex || (FN.ex = E.some(e => e.status === 'Pending') ? 'Pending' : 'All');
    const cnt = st => E.filter(e => e.status === st).length;
    const list = E.filter(e => F === 'All' || e.status === F).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const sum = st => E.filter(e => e.status === st).reduce((t, e) => t + e.amount, 0);
    box.innerHTML = `<div class="kpis"><div class="kpi"><b>${rs(sum('Pending'))}</b><span>Waiting approval</span></div><div class="kpi red"><b>${rs(sum('Approved'))}</b><span>Approved, not paid</span></div></div>
      <div class="chips">${[['Pending', 'To approve'], ['Approved', 'To pay'], ['Paid', 'Paid'], ['Rejected', 'Rejected'], ['All', 'All']].map(([k, l]) => `<button class="chip ${F === k ? 'on' : ''}" data-xf="${k}">${l}<span class="n">${k === 'All' ? E.length : cnt(k)}</span></button>`).join('')}</div>
      <div class="rows">${list.map(e => exRow(e)).join('') || `<div class="empty">${I.wallet}<div>${F === 'Pending' ? 'Nothing waiting for approval' : 'No expenses here'}</div></div>`}</div>`;
    box.querySelectorAll('[data-xf]').forEach(b => b.onclick = () => { FN.ex = b.dataset.xf; drawExpenses(box, D); });
    box.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => openExpenseCard(E.find(e => e.id === b.dataset.ex), finReload));
  }

  // ---------- Event audit ----------
  function evTotals(name) {
    const D = FN.d, inc = D.ayanat.filter(a => valid(a) && a.event === name), exp = D.expenses.filter(e => e.event === name && e.status !== 'Rejected');
    const ti = inc.reduce((t, a) => t + a.amount, 0), te = exp.filter(e => e.status !== 'Pending').reduce((t, e) => t + e.amount, 0), tp = exp.filter(e => e.status === 'Pending').reduce((t, e) => t + e.amount, 0);
    return { inc, exp, ti, te, tp, bal: ti - te };
  }
  function drawFinEvents(box, D) {
    const evs = D.events.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    box.innerHTML = `<div class="hint" style="text-align:left;margin:0 4px 10px">Every ayanat and expense tagged with an event comes into its audit by itself. Tap an event to see income, expenses and balance, or to download the audit.</div>
      ${evs.map(e => { const t = evTotals(e.name); return `<button class="acard evcard" data-evn="${esc(e.name)}"><div class="row1"><div class="who"><b>${esc(e.name)}</b><span>${e.date ? esc(fdate(e.date)) : 'No date'}${e.status === 'Closed' ? ' · Closed' : ''}</span></div><span class="status ${t.bal >= 0 ? 'st-good' : 'st-closed'}">${t.bal >= 0 ? '' : '−'}${rs(Math.abs(t.bal))}</span></div>
        <div class="evbar"><div><span>Income</span><b class="greent">${rs(t.ti)}</b></div><div><span>Expenses</span><b class="redt">${rs(t.te)}</b></div>${e.budget ? `<div><span>Budget</span><b>${rs(e.budget)}</b></div>` : ''}</div>
        ${t.tp ? `<div class="hint" style="text-align:left;margin-top:6px">${rs(t.tp)} more waiting for approval</div>` : ''}</button>`; }).join('') || `<div class="empty">${I.star}<div>No events yet. Tap + to add one, e.g. Nuqta e Aghaz.</div></div>`}`;
    box.querySelectorAll('[data-evn]').forEach(b => b.onclick = () => openEventAudit(b.dataset.evn));
  }
  function openEventEditor(ev) {
    const D = FN.d, sug = (D.tzEvents || []).filter(n => !D.events.some(e => e.name === n));
    const s = sheet(`<h3>${ev ? 'Edit event' : 'New event'}</h3>
      <div class="field"><label>Event name</label><input class="input" id="en" list="enl" value="${esc(ev ? ev.name : '')}" placeholder="e.g. Nuqta e Aghaz 2026"><datalist id="enl">${sug.map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="field"><label>Date</label><input class="input" type="date" id="ed" value="${ev && ev.date ? ev.date.slice(0, 10) : ''}"></div>
      <div class="field"><label>Budget (optional)</label><input class="input" id="eb" inputmode="numeric" value="${ev && ev.budget ? ev.budget : ''}"></div></div>
      <div class="field"><label>Status</label>${sel('est', [['Open', 'Open — expenses can be added'], ['Closed', 'Closed']], ev ? ev.status : 'Open')}</div>
      <div class="field"><label>Notes</label><input class="input" id="eno" value="${esc(ev ? ev.notes : '')}"></div>
      <button class="btn btn-blue btn-block" id="esv">Save</button>`);
    s.querySelector('#esv').onclick = async () => {
      const name = s.querySelector('#en').value.trim();
      try { await api('saveFinEvent', { event: { old: ev ? ev.name : '', name, date: s.querySelector('#ed').value, budget: s.querySelector('#eb').value, status: s.querySelector('#est').value, notes: s.querySelector('#eno').value } }); s.remove(); toast('Saved'); await finReload(); if (ev) openEventAudit(name); } catch (e) { toast(e.message); }
    };
  }
  function openEventAudit(name) {
    const ev = FN.d.events.find(e => e.name === name); if (!ev) return;
    const t = evTotals(name), cats = {};
    t.exp.filter(e => e.status !== 'Pending').forEach(e => cats[e.cat] = (cats[e.cat] || 0) + e.amount);
    const maxC = Math.max(1, ...Object.values(cats));
    const s = sheet(`<div class="shead"><span class="av big">${I.star}</span><div style="flex:1;min-width:0"><h3>${esc(name)}</h3><div class="subt" style="margin:0">${ev.date ? esc(fdate(ev.date)) : 'No date'}${ev.status === 'Closed' ? ' · Closed' : ''}</div></div></div>
      <div class="dstats" style="margin-top:12px"><div><b class="greent">${rs(t.ti)}</b><span>Income</span></div><div><b class="redt">${rs(t.te)}</b><span>Expenses</span></div><div><b>${t.bal < 0 ? '−' : ''}${rs(Math.abs(t.bal))}</b><span>${t.bal < 0 ? 'Short' : 'Balance'}</span></div></div>
      ${ev.budget ? `<div class="bp"><span>Budget used: ${rs(t.te)} of ${rs(ev.budget)}</span><div class="progress"><i style="width:${Math.min(100, pct(t.te, ev.budget))}%;${t.te > ev.budget ? 'background:var(--red)' : ''}"></i></div></div>` : ''}
      ${t.tp ? `<div class="notice" style="margin-top:8px">${rs(t.tp)} of expenses still waiting for approval — not counted yet.</div>` : ''}
      <div class="ibar"><button class="btn btn-wa" id="eai">${I.plus}Income</button><button class="btn btn-rm" id="eae">${I.plus}Expense</button><button class="btn btn-call" id="eax">${I.download}Audit</button><button class="btn btn-sv" id="eaed">${I.file}Edit</button></div>
      ${Object.keys(cats).length ? `<div class="mhead"><span>Where the money went</span></div><div class="catbars">${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div><span>${CAT_IC[c] || ''} ${esc(c)}</span><i style="width:${Math.round(v * 100 / maxC)}%"></i><b>${rs(v)}</b></div>`).join('')}</div>` : ''}
      <div class="mhead"><span>Income · ${t.inc.length}</span><span>${rs(t.ti)}</span></div><div class="rows">${t.inc.map(ayRow).join('') || '<div class="empty" style="padding:16px">No income tagged yet</div>'}</div>
      <div class="mhead"><span>Expenses · ${t.exp.length}</span><span>${rs(t.te)}</span></div><div class="rows">${t.exp.map(e => exRow(e)).join('') || '<div class="empty" style="padding:16px">No expenses tagged yet</div>'}</div>`);
    const again = async () => { await finReload(); openEventAudit(name); };
    s.querySelector('#eai').onclick = () => { s.remove(); openNewRaseed(null, { event: name }); };
    s.querySelector('#eae').onclick = () => { s.remove(); openExpense(null, { event: name }, again); };
    s.querySelector('#eaed').onclick = () => { s.remove(); openEventEditor(ev); };
    s.querySelector('#eax').onclick = () => auditXlsx(ev, t);
    s.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { s.remove(); openRaseed(FN.d.ayanat.find(a => a.id === b.dataset.rv)); });
    s.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { s.remove(); openExpenseCard(FN.d.expenses.find(e => e.id === b.dataset.ex), again); });
  }
  async function auditXlsx(ev, t) {
    try { await loadXlsx(); } catch (e) { return toast(e.message); }
    const d = x => x ? fdate(x) : '';
    const summary = [['Event audit', ev.name], ['Date', d(ev.date)], ['Made on', fdate(new Date().toISOString())], [], ['Total income', t.ti], ['Total expenses (approved + paid)', t.te], ['Balance', t.bal], ['Budget', ev.budget || ''], ['Waiting approval (not counted)', t.tp], [], ['Expenses by category']];
    const cats = {}; t.exp.filter(e => e.status !== 'Pending').forEach(e => cats[e.cat] = (cats[e.cat] || 0) + e.amount); Object.entries(cats).forEach(([c, v]) => summary.push([c, v]));
    const inc = [['Date', 'Raseed no.', 'From', 'Amount', 'Mad', 'Kind', 'Received by', 'Note']].concat(t.inc.map(a => [d(a.date), a.no, a.name, a.amount, a.mad, a.kind, a.by, a.note]));
    const exp = [['Date', 'Category', 'Description', 'Amount', 'Spent by', 'Status', 'Approved by', 'Paid via', 'Bill photo']].concat(t.exp.map(e => [d(e.date), e.cat, e.desc, e.amount, e.byName, e.status, e.approvedBy, e.paidVia, e.photos.length ? 'Yes' : 'No']));
    const wb = XLSX.utils.book_new();
    [['Summary', summary], ['Income', inc], ['Expenses', exp]].forEach(([n, rows]) => { const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = rows[0].map((_, i) => ({ wch: i === 2 || n === 'Summary' && i === 0 ? 32 : 16 })); XLSX.utils.book_append_sheet(wb, ws, n); });
    XLSX.writeFile(wb, 'Audit ' + ev.name.replace(/[^\w .-]+/g, ' ').trim() + '.xlsx');
    toast('Audit downloaded');
  }

  // ---------- Import old raseed books (Excel) ----------
  function openImportAyanat() {
    const s = sheet(`<h3>Import raseed books from Excel</h3><div class="subt">Columns like raseed no., name, amount, type (Khusoosi / Mahana / Umoomi), date, book no. Duplicate raseed numbers are skipped.</div>
      <div class="field"><input class="input" type="file" id="imf" accept=".xlsx,.xls,.csv"></div><div id="imb"></div>`);
    const F = [['no', 'Raseed no.', /raseed|rseed|receipt|rasid|رسید|^no\.?$|serial|number/i], ['name', 'Name', /name|naam|jinab|donor|muawin|جناب|نام/i], ['amount', 'Amount', /amount|raqam|rqm|rs|rupee|رقم/i],
      ['mad', 'Type (mad)', /type|mad|category|nature|بمد/i], ['date', 'Date', /date|tareekh|tarikh|تاریخ|مورخہ/i], ['book', 'Book no.', /book|کتاب/i], ['phone', 'Phone', /phone|mobile|contact|whatsapp|cell/i], ['by', 'Received by', /recei|wusool|collect|وصول/i], ['note', 'Note', /note|remark|comment/i]];
    s.querySelector('#imf').onchange = async () => {
      const f = s.querySelector('#imf').files[0]; if (!f) return;
      const box = s.querySelector('#imb'); box.innerHTML = '<div class="spinner"></div>';
      try { await loadXlsx(); } catch (e) { box.textContent = e.message; return; }
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true });
      const sheets = wb.SheetNames.map(n => ({ n, rows: XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, blankrows: false, raw: false, defval: '', dateNF: 'yyyy-mm-dd' }) })).filter(x => x.rows.length > 1);
      if (!sheets.length) { box.textContent = 'This file looks empty'; return; }
      let pick = sheets.map(x => x.n);
      const draw = () => {
        const use = sheets.filter(x => pick.includes(x.n)), head = (use[0] || sheets[0]).rows[0].map(h => String(h).trim());
        const map = {}; F.forEach(([k, , re]) => { const taken = Object.values(map); const i = head.findIndex((h, j) => re.test(h) && !taken.includes(j) && !(k === 'no' && /phone|mobile|contact/i.test(h))); map[k] = i; });
        const total = use.reduce((t, x) => t + x.rows.length - 1, 0);
        box.innerHTML = `${sheets.length > 1 ? `<label class="lbl2">Sheets (one per book?)</label><div class="chips">${sheets.map(x => `<button class="chip ${pick.includes(x.n) ? 'on' : ''}" data-sh="${esc(x.n)}">${esc(x.n)}<span class="n">${x.rows.length - 1}</span></button>`).join('')}</div>` : ''}
          <label class="lbl2">Which column is which?</label>
          <div class="mapgrid">${F.map(([k, l]) => `<span>${l}</span><select class="input" data-mp="${k}"><option value="-1">—</option>${head.map((h, i) => `<option value="${i}" ${map[k] === i ? 'selected' : ''}>${esc(h || 'Column ' + (i + 1))}</option>`).join('')}</select>`).join('')}</div>
          <div class="field" style="margin-top:10px"><label>Book no. (if not in a column${sheets.length > 1 ? ' — sheet name is used when it is a number' : ''})</label><input class="input" id="imbk" placeholder="e.g. 470"></div>
          <div class="field"><label>Event (optional — tag all these to an event)</label><select class="input" id="imev"><option value="">None</option>${FN.d.events.map(e => `<option>${esc(e.name)}</option>`).join('')}</select></div>
          <button class="btn btn-blue btn-block" id="imgo">Import ${total} rows</button>`;
        box.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { const n = b.dataset.sh; pick = pick.includes(n) ? pick.filter(x => x !== n) : pick.concat(n); if (!pick.length) pick = [n]; draw(); });
        box.querySelector('#imgo').onclick = async () => {
          const m = {}; box.querySelectorAll('[data-mp]').forEach(x => m[x.dataset.mp] = +x.value);
          if (m.no < 0 || m.name < 0 || m.amount < 0) return toast('Choose the raseed no., name and amount columns');
          const bk = box.querySelector('#imbk').value.trim(), event = box.querySelector('#imev').value, rows = [];
          use.forEach(x => x.rows.slice(1).forEach(r => { const o = {}; F.forEach(([k]) => { if (m[k] >= 0) o[k] = String(r[m[k]] == null ? '' : r[m[k]]).trim(); }); if (!o.book) o.book = bk || (/^\d+$/.test(x.n.trim()) ? x.n.trim() : ''); o.event = event; if (o.no || o.name) rows.push(o); }));
          const b = box.querySelector('#imgo'); b.disabled = true; b.textContent = 'Importing…';
          try {
            const j = await api('importAyanat', { rows });
            box.innerHTML = `<div class="notice">${I.check} ${j.added} raseeds imported${j.newDonors ? ', ' + j.newDonors + ' new names added to Donors' : ''}.</div>
              ${j.skipped.length ? `<div class="mhead"><span>Skipped · ${j.skipped.length}</span></div><div class="gapgrid" style="grid-template-columns:1fr">${j.skipped.slice(0, 80).map(x => `<span style="text-align:left">Row ${x.line}${x.no ? ' · #' + esc(x.no) : ''}: ${esc(x.why)}</span>`).join('')}</div>` : ''}`;
            finReload();
          } catch (e) { toast(e.message); b.disabled = false; b.textContent = 'Import'; }
        };
      };
      draw();
    };
  }

  const finGuard = () => { if (!hasPerm('finance')) { location.hash = '#/app'; return false; } return true; };
  async function renderFinance() {
    if (!finGuard()) return;
    shell('Finance', 'Ayanat, expenses & donors', '<div class="spinner"></div>', '#/app');
    try { FN.d = await api('finance'); } catch (e) { document.querySelector('.main').innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
    drawFinance();
  }
  async function finReload() { try { FN.d = await api('finance'); } catch (e) { toast(e.message); } if (route().indexOf('/app/alumni') === 0) drawDonors(document.getElementById('fbody'), FN.d); else drawFinance(); }
  function drawFinance() {
    const D = FN.d, main = document.querySelector('.main');
    const tabs = `<div class="seg seg5">${[['ayanat', 'Ayanat'], ['expenses', 'Expenses'], ['donors', 'Donors'], ['events', 'Events'], ['books', 'Books']].map(([k, l]) => `<button class="${FN.tab === k ? 'on' : ''}" data-ft="${k}">${l}</button>`).join('')}</div>`;
    main.innerHTML = tabs + '<div id="fbody"></div>';
    main.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { FN.tab = b.dataset.ft; drawFinance(); window.scrollTo(0, 0); });
    ({ ayanat: drawAyanat, expenses: drawExpenses, donors: drawDonors, events: drawFinEvents, books: drawBooks }[FN.tab])(document.getElementById('fbody'), D);
    let fab = document.getElementById('fab'); if (!fab) { fab = document.createElement('button'); fab.id = 'fab'; fab.className = 'fab'; fab.setAttribute('aria-label', 'Add'); fab.innerHTML = I.plus; $app.appendChild(fab); }
    fab.onclick = () => ({ donors: () => openDonor(null), books: () => openBook(null), events: () => openEventEditor(null), expenses: () => openExpense(null, {}, finReload) }[FN.tab] || (() => openNewRaseed()))();
  }
  const fdate = iso => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const valid = a => a.status !== 'Mansookh';
  function openNewRaseed(donor, pre) {
    pre = pre || {};
    const s = sheet(`<h3>${pre.event ? 'Add income' : 'New raseed'}</h3><div class="subt">${donor ? 'For ' + esc(donor.name) : pre.event ? 'For ' + esc(pre.event) : 'Which kind?'}</div>
      <button class="opt2" data-k="Physical"><span class="av">${I.book}</span><span><b>From the raseed book</b><small>Enter a paper raseed: book no., raseed no. & photo</small></span></button>
      <button class="opt2" data-k="Digital"><span class="av" style="background:var(--ink-1);color:#fff">${I.file}</span><span><b>Digital raseed</b><small>The app makes the raseed — send it on WhatsApp</small></span></button>
      ${donor ? '' : `<button class="opt2" data-k="Other"><span class="av" style="background:var(--green-soft);color:var(--green)">${I.wallet}</span><span><b>Other income</b><small>Sponsor, tickets, stall — money without a raseed</small></span></button>`}
      ${donor || pre.event ? '' : `<button class="opt2" data-k="Import"><span class="av" style="background:var(--amber-soft);color:var(--amber)">${I.download}</span><span><b>Import old raseed books</b><small>From Excel files — all at once</small></span></button>`}`);
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { s.remove(); b.dataset.k === 'Import' ? openImportAyanat() : openAyanat(b.dataset.k, null, donor, pre); });
  }
  const monName = k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }); };
  function drawAyanat(box, D) {
    const mk = D.month, yk = mk.slice(0, 4), A = D.ayanat;
    const mon = A.filter(a => valid(a) && (a.date || '').slice(0, 7) === mk), yr = A.filter(a => valid(a) && (a.date || '').slice(0, 4) === yk);
    const q = FN.aq.toLowerCase();
    const list = A.filter(a => !q || [a.name, a.no, a.book, a.mad].join(' ').toLowerCase().includes(q)).sort((x, y) => (y.date || '').localeCompare(x.date || '') || (y.addedAt || '').localeCompare(x.addedAt || ''));
    const groups = []; list.forEach(a => { const k = (a.date || '').slice(0, 7) || '—'; let g = groups.find(x => x.k === k); if (!g) groups.push(g = { k, items: [] }); g.items.push(a); });
    box.innerHTML = `
      <div class="kpis"><div class="kpi green"><b>${rs(mon.reduce((t, a) => t + a.amount, 0))}</b><span>In this month</span></div>
        <div class="kpi red"><b>${rs(D.expenses.filter(e => e.status === 'Paid' && (e.date || '').slice(0, 7) === mk).reduce((t, e) => t + e.amount, 0))}</b><span>Spent this month</span></div>
        <div class="kpi"><b>${rs(A.filter(valid).reduce((t, a) => t + a.amount, 0) - D.expenses.filter(e => e.status === 'Paid').reduce((t, e) => t + e.amount, 0))}</b><span>Balance (all time)</span></div></div>
      <div class="hint" style="text-align:left;margin:-4px 4px 10px">This year: ${rs(yr.reduce((t, a) => t + a.amount, 0))} in ${yr.length} raseeds</div>
      <div class="search" style="margin-bottom:6px">${I.search}<input class="input" id="aq" placeholder="Search name or raseed no." value="${esc(FN.aq)}"></div>
      ${groups.map(g => `<div class="mhead"><span>${g.k === '—' ? 'No date' : esc(monName(g.k))}</span><span>${rs(g.items.filter(valid).reduce((t, a) => t + a.amount, 0))}</span></div>
        <div class="rows">${g.items.map(ayRow).join('')}</div>`).join('') || `<div class="empty">${I.wallet}<div>${A.length ? 'Nothing matches' : 'No raseed yet. Tap + to enter one from the raseed book or make a digital raseed.'}</div></div>`}`;
    box.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => openRaseed(A.find(a => a.id === b.dataset.rv)));
    const q2 = document.getElementById('aq'); q2.oninput = () => { FN.aq = q2.value; clearTimeout(q2._t); q2._t = setTimeout(() => { drawAyanat(box, D); const n = document.getElementById('aq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
  }
  function ayRow(a) {
    const d = a.date ? new Date(a.date) : null;
    return `<button class="frow" data-rv="${esc(a.id)}"><span class="av ${a.kind === 'Digital' ? 'dk' : ''}">${d ? `<b>${d.getDate()}</b><i>${d.toLocaleString('en-US', { month: 'short' })}</i>` : I.file}</span>
      <span class="tx"><b>${esc(a.name)}</b><small>${a.kind === 'Other' ? 'Other income' : '#' + esc(a.no) + ' · ' + esc(a.mad || '')}${a.kind === 'Digital' ? ' · Digital' : a.book ? ' · Book ' + esc(a.book) : ''}${a.event ? ' · ' + esc(a.event) : ''}</small></span>
      <span class="amt ${valid(a) ? '' : 'x'}">${valid(a) ? rs(a.amount) : 'Cancelled'}</span></button>`;
  }
  async function showPhotos(a) {
    const s = sheet(`<h3>Raseed ${esc(a.no)} — photo</h3><div id="phx"><div class="spinner"></div></div>`);
    const out = [];
    for (const id of a.photos) { try { out.push((await api('finPhoto', { id })).data); } catch (e) { toast(e.message); } }
    s.querySelector('#phx').innerHTML = out.map(u => `<img src="${u}" alt="" style="width:100%;border-radius:10px;margin-bottom:8px">`).join('') || 'Could not load';
  }
  function openAyanat(kind, a, donor, pre) {
    pre = pre || {};
    const D = FN.d, ed = !!a, other = kind === 'Other', phys = kind === 'Physical';
    let donorId = a ? a.donorId : donor ? donor.id : '', mad = a ? a.mad : pre.event ? 'Event' : donor && ['Khusoosi', 'Mahana', 'Umoomi'].includes(donor.type) ? donor.type : 'Umoomi', photos = [];
    const evOpts = D.events.filter(e => e.status !== 'Closed' || (a && a.event === e.name)).map(e => e.name);
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const s = sheet(`<h3>${ed ? (other ? 'Edit income' : 'Edit raseed ' + esc(a.no)) : other ? 'Other income' : phys ? 'Enter a raseed from the book' : 'Make a digital raseed'}</h3>
      ${other && !ed ? '<div class="subt">Money that came without a raseed — sponsor, tickets, stall etc.</div>' : ''}
      ${phys ? `<div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div class="field"><label>Book no.</label><input class="input" id="rb" list="rbl" value="${esc(a ? a.book : FN.lastBook || '')}" placeholder="optional"><datalist id="rbl">${D.books.map(b => `<option value="${esc(b.book)}">`).join('')}</datalist></div>
        <div class="field"><label>Raseed no.</label><input class="input" id="rn" inputmode="numeric" value="${esc(a ? a.no : '')}" ${ed ? 'disabled' : ''} placeholder="023466"></div></div>` : (ed || other ? '' : '<div class="notice">The app gives the next digital raseed number by itself.</div>')}
      <div class="field"><label>${other ? 'From (source)' : 'Jinab (who gave it)'}</label><input class="input" id="rj" value="${esc(a ? a.name : donor ? donor.name : '')}" placeholder="Search donors or write a new name" autocomplete="off"><div id="rjs" class="plist"></div><div class="hint" id="rjl" style="text-align:left"></div></div>
      <div class="field" id="rpf"><label>Phone (for a new person)</label><input class="input" id="rp" inputmode="tel" placeholder="03xx xxxxxxx"></div>
      <div class="field"><label>Amount (Rs)</label><input class="input" id="ra" inputmode="numeric" value="${a ? a.amount : ''}"><div class="hint" id="raw" dir="rtl" style="text-align:right"></div></div>
      <div class="field"><label>Event</label><select class="input" id="rev"><option value="">None</option>${evOpts.map(n => `<option ${((a && a.event) || pre.event) === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
      <div class="field" ${other ? 'style="display:none"' : ''}><label>Mad (for)</label><div class="chips" id="rm" style="flex-wrap:wrap">${D.mads.map(m => `<button class="chip ${mad === m ? 'on' : ''}" data-md="${m}">${m}</button>`).join('')}</div><input class="input" id="rmo" placeholder="or write something else (e.g. Nuqta e Aghaz)" value="${esc(D.mads.includes(mad) ? '' : mad)}"></div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div class="field"><label>Date</label><input class="input" type="date" id="rd" value="${a && a.date ? a.date.slice(0, 10) : today}"></div>
        <div class="field" ${other ? 'style="display:none"' : ''}><label>Maqam</label><input class="input" id="rq" value="${esc(a ? a.muqam : D.muqam)}"></div></div>
      <div class="field"><label>Received by</label><input class="input" id="rby" value="${esc(a ? a.by : S.user.name || '')}"></div>
      ${phys ? `<div class="field"><label>Photo of the raseed (both halves)</label><input class="input" type="file" id="rph" accept="image/*" multiple>${a && a.photos.length ? `<div class="hint" style="text-align:left">${a.photos.length} photo saved. New photos are added to it.</div>` : ''}</div>` : ''}
      <div class="field"><label>Note</label><input class="input" id="rnt" value="${esc(a && valid(a) ? a.note : '')}"></div>
      <button class="btn btn-blue btn-block" id="rsave">${ed ? 'Save' : other ? 'Save income' : phys ? 'Save raseed' : 'Make raseed'}</button>
      ${ed ? `<button class="btn btn-block ${valid(a) ? 'btn-rm' : 'btn-sv'}" id="rcan" style="margin-top:8px">${valid(a) ? 'Cancel this raseed (Mansookh)' : 'Restore this raseed'}</button>` : ''}`);
    const $ = id => s.querySelector('#' + id);
    const showLink = () => { const d = D.donors.find(x => x.id === donorId); $('rjl').innerHTML = d ? `${I.check} Donor: <b>${esc(d.name)}</b>${d.phone ? ' · ' + esc(d.phone) : ''} <button class="linkbtn" id="rjx">change</button>` : ($('rj').value.trim() && !other ? 'New person — will be added to Donors' : ''); $('rpf').style.display = d || other ? 'none' : ''; const x = $('rjx'); if (x) x.onclick = () => { donorId = ''; showLink(); $('rj').focus(); }; };
    $('rj').oninput = () => {
      donorId = ''; const q = $('rj').value.trim().toLowerCase();
      const m = q.length < 2 ? [] : D.donors.filter(d => (d.name + ' ' + d.phone).toLowerCase().includes(q)).slice(0, 6);
      $('rjs').innerHTML = m.map(d => `<button class="prow" data-dn="${esc(d.id)}"><b>${esc(d.name)}</b><small>${esc(d.phone || '')} · ${esc(d.type)}</small></button>`).join('');
      $('rjs').querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { const d = D.donors.find(x => x.id === b.dataset.dn); donorId = d.id; $('rj').value = d.name; $('rjs').innerHTML = ''; if (['Khusoosi', 'Mahana', 'Umoomi'].includes(d.type)) { mad = d.type; s.querySelectorAll('[data-md]').forEach(c => c.classList.toggle('on', c.dataset.md === mad)); } if (d.type === 'Mahana' && d.monthly && !$('ra').value) { $('ra').value = d.monthly; words(); } showLink(); });
      showLink();
    };
    const words = () => { const v = Number(String($('ra').value).replace(/\D/g, '')); $('raw').textContent = v ? urduWords(v) : ''; };
    $('ra').oninput = words; words(); showLink();
    s.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { mad = b.dataset.md; $('rmo').value = ''; s.querySelectorAll('[data-md]').forEach(c => c.classList.toggle('on', c === b)); });
    $('rmo').oninput = () => { if ($('rmo').value.trim()) s.querySelectorAll('[data-md]').forEach(c => c.classList.remove('on')); };
    if ($('rph')) $('rph').onchange = async () => { photos = await Promise.all([...$('rph').files].map(async f => ({ name: f.name, mime: 'image/jpeg', data: await shrinkImage(f) }))); };
    $('rsave').onclick = async () => {
      const b = $('rsave'); b.disabled = true; b.textContent = 'Saving…';
      const body = { id: a ? a.id : '', kind, book: $('rb') ? $('rb').value.trim() : '', no: $('rn') ? $('rn').value.trim() : '', name: $('rj').value.trim(), donorId, phone: $('rp').value,
        amount: $('ra').value, mad: other ? 'Event' : ($('rmo').value.trim() || mad), event: $('rev').value, date: $('rd').value, muqam: $('rq').value, by: $('rby').value, note: $('rnt').value, photos };
      try {
        const j = await api('saveAyanat', { raseed: body });
        if (body.book) FN.lastBook = body.book;
        s.remove(); toast(ed ? 'Saved' : 'Raseed ' + j.no + ' saved'); await finReload();
        if (pre.event) openEventAudit(pre.event); else if (!ed && kind === 'Digital') openRaseed(FN.d.ayanat.find(x => x.id === j.id));
      } catch (e) { toast(e.message); b.disabled = false; b.textContent = 'Save'; }
    };
    if ($('rcan')) $('rcan').onclick = async () => {
      const cancel = valid(a), note = cancel ? window.prompt('Why is this raseed cancelled? (e.g. written wrong)') : a.note;
      if (cancel && !note) return;
      try { await api('ayanatStatus', { id: a.id, status: cancel ? 'Mansookh' : 'Valid', note }); s.remove(); toast(cancel ? 'Marked cancelled' : 'Restored'); finReload(); } catch (e) { toast(e.message); }
    };
  }

  // the raseed picture — same design as the printed raseed book (both halves)
  let RFONT = null, RLOGO = null;
  function raseedAssets() {
    if (!RFONT) {
      RFONT = Promise.all([['nq400.woff2', '400'], ['nq700.woff2', '700']].map(([f, w]) => new FontFace('Noto Nastaliq Urdu', `url(${f})`, { weight: w }).load().then(ff => document.fonts.add(ff))).concat(document.fonts.load('600 26px Poppins'))).catch(() => { });
      RLOGO = new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'jamiat.png'; });
    }
    return Promise.all([RFONT, RLOGO]);
  }
  async function raseedCanvas(a) {
    const [, logo] = await raseedAssets();
    const W = 900, H = 640, cv = document.createElement('canvas'); cv.width = W * 2 + 20; cv.height = H + 20;
    const c = cv.getContext('2d'), NQ = '"Noto Nastaliq Urdu", serif', PINK = '#c63f86', LBL = '#b14d84', INK = '#1f3f94';
    c.fillStyle = '#f3e9ee'; c.fillRect(0, 0, cv.width, cv.height);
    const isUr = t => /[\u0600-\u06FF]/.test(t);
    const txt = (t, x, y, font, color, align) => { c.font = font; c.fillStyle = color; c.textAlign = align || 'right'; c.direction = isUr(t) ? 'rtl' : 'ltr'; c.fillText(t, x, y); };
    const val = (t, x, y, size, align) => txt(String(t || ''), x, y, isUr(t) ? `400 ${size}px ${NQ}` : `600 ${size - 4}px Poppins, sans-serif`, INK, align || 'center');
    const dots = (x1, x2, y) => { c.save(); c.strokeStyle = '#8c8c9a'; c.setLineDash([3, 5]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); c.restore(); };
    const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const d = a.date ? new Date(a.date) : new Date(), dt = `${d.getDate()} ${UR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const half = ox => {
      const g = c.createRadialGradient(ox + W / 2, 10 + H / 2, 200, ox + W / 2, 10 + H / 2, 620); g.addColorStop(0, '#fffdfe'); g.addColorStop(1, '#fbe6ef');
      c.fillStyle = g; c.fillRect(ox, 10, W, H);
      txt('رسید نمبر', ox + W - 40, 72, `400 22px ${NQ}`, LBL); dots(ox + 330, ox + W - 140, 74);
      c.font = '700 40px "Courier New", monospace'; c.fillStyle = '#4b4b55'; c.textAlign = 'center'; c.direction = 'ltr'; c.fillText(String(a.no), ox + 560, 66);
      txt('بیت المال', ox + 310, 96, `400 22px ${NQ}`, LBL);
      c.fillStyle = '#9ed6f0'; c.fillRect(ox + 20, 240, W - 40, 40);
      txt('پاکستان اسلامی چھاترو شنگھو', ox + 540, 271, `400 20px ${NQ}`, '#d0559b', 'center');
      c.save(); c.font = `700 52px ${NQ}`; c.textAlign = 'center'; c.direction = 'rtl'; c.lineJoin = 'round';
      c.strokeStyle = '#4e93d6'; c.lineWidth = 5; c.strokeText('اسلامی جمعیت طلبہ پاکستان', ox + 555, 196); c.fillStyle = '#ea74ad'; c.fillText('اسلامی جمعیت طلبہ پاکستان', ox + 555, 196); c.restore();
      if (logo) { c.save(); c.globalAlpha = .92; c.drawImage(logo, ox + 48, 110, 165, 160); c.restore(); }
      // fields
      const R = ox + W - 40, L = ox + 345;
      txt('جناب', R, 345, `400 24px ${NQ}`, LBL); dots(L + 70, R - 60, 352); txt('صاحب سے', L + 60, 345, `400 22px ${NQ}`, LBL); val(a.name, (L + 70 + R - 60) / 2, 340, 30);
      txt('مبلغ', R, 425, `400 24px ${NQ}`, LBL); dots(L + 50, R - 60, 432); txt('روپے', L + 40, 425, `400 22px ${NQ}`, LBL); val(urduWords(a.amount), (L + 50 + R - 60) / 2, 420, 28);
      txt('بمد', R, 505, `400 24px ${NQ}`, LBL); dots(L, R - 60, 512); val(MAD_UR[a.mad] || a.mad, (L + R - 60) / 2, 500, 30);
      txt('بشکریہ وصول پائے', R - 10, 595, `400 22px ${NQ}`, LBL);
      // left box
      rr(ox + 40, 300, 280, 320, 22); c.fillStyle = 'rgba(244,200,222,.55)'; c.fill();
      const bx = ox + 305;
      txt('مورخہ', bx, 360, `400 20px ${NQ}`, LBL); dots(ox + 60, bx - 60, 366); val(dt, ox + 155, 356, 24);
      txt('مقام', bx, 440, `400 20px ${NQ}`, LBL); dots(ox + 60, bx - 50, 446); val(a.muqam || '', ox + 160, 438, 30);
      txt('روپے', bx, 520, `400 20px ${NQ}`, LBL); c.fillStyle = '#fff'; c.fillRect(ox + 70, 480, 175, 52); val(Number(a.amount).toLocaleString('en-US') + '/-', ox + 157, 517, 30);
      txt('دستخط وصول کنندہ', bx, 568, `400 16px ${NQ}`, LBL); val(a.by || '', ox + 180, 604, 24);
      if (a.kind === 'Digital') { c.font = '500 13px Poppins, sans-serif'; c.fillStyle = '#9a8f96'; c.textAlign = 'left'; c.direction = 'ltr'; c.fillText('Digital raseed · Jamiat UET app', ox + 22, H + 2); }
      if (!valid(a)) { c.save(); c.translate(ox + W / 2, 10 + H / 2); c.rotate(-.35); c.font = '800 110px Poppins, sans-serif'; c.fillStyle = 'rgba(200,30,40,.28)'; c.textAlign = 'center'; c.fillText('CANCELLED', 0, 30); c.restore(); }
    };
    half(10); half(W + 10);
    c.save(); c.strokeStyle = '#b9aab2'; c.setLineDash([2, 10]); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(W + 10, 14); c.lineTo(W + 10, H + 6); c.stroke(); c.restore();
    return cv;
  }
  function raseedMsg(a) { return `Assalam-o-Alaikum ${a.name} sahib,\nAap ki ayanat ${rs(a.amount)} (${a.mad}) wusool hui. Raseed no. ${a.no}, ${fdate(a.date)}.\nJazakAllah khair — Bait-ul-Maal, Islami Jamiat Talaba UET Lahore`; }
  async function openRaseed(a) {
    if (!a) return;
    const s = sheet(`<div class="shead"><div><h3>${esc(a.name)}</h3><div class="subt">${rs(a.amount)} · ${esc(a.mad)} · ${esc(fdate(a.date))}</div></div>${valid(a) ? '' : '<span class="status st-closed">Cancelled</span>'}</div>
      ${a.kind === 'Other' ? '' : '<div id="rimg" class="rimg"><div class="spinner"></div></div>'}
      <div class="ibar"><button class="btn btn-wa" id="rshare">${I.wa}Send</button><button class="btn btn-call" id="rdl">${I.download}Save</button>
        ${a.photos && a.photos.length ? `<button class="btn btn-sv" id="rph">${I.media}Photo</button>` : ''}<button class="btn btn-sv" id="red">${I.file}Edit</button></div>
      <div class="kv2"><span>Raseed</span><b>${esc(a.no)}${a.book ? ' · Book ' + esc(a.book) : ''}</b><span>Received by</span><b>${esc(a.by)}</b>${a.event ? `<span>Event</span><b>${esc(a.event)}</b>` : ''}<span>Entered by</span><b>${esc(a.addedBy)}</b>${a.note ? `<span>Note</span><b>${esc(a.note)}</b>` : ''}</div>`);
    s.querySelector('#red').onclick = () => { s.remove(); openAyanat(a.kind, a); };
    const ph = s.querySelector('#rph'); if (ph) ph.onclick = () => showPhotos(a);
    if (a.kind === 'Other') { ['rshare', 'rdl'].forEach(x => s.querySelector('#' + x).remove()); return; }
    let blob;
    try { const cv = await raseedCanvas(a); s.querySelector('#rimg').innerHTML = `<img src="${cv.toDataURL('image/png')}" alt="">`; blob = await new Promise(r => cv.toBlob(r, 'image/png')); }
    catch (e) { s.querySelector('#rimg').textContent = 'Could not draw the raseed'; return; }
    const fname = 'Raseed ' + a.no + '.png', file = new File([blob], fname, { type: 'image/png' }), donor = FN.d.donors.find(d => d.id === a.donorId) || {};
    const dl = () => { const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = fname; document.body.appendChild(l); l.click(); setTimeout(() => l.remove(), 3000); };
    s.querySelector('#rdl').onclick = dl;
    s.querySelector('#rimg').onclick = () => { const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = `<img src="${s.querySelector('#rimg img').src}" alt="">`; lb.onclick = () => lb.remove(); document.body.appendChild(lb); };
    s.querySelector('#rshare').onclick = () => {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { copyTxt(raseedMsg(a)); navigator.share({ files: [file], text: raseedMsg(a) }).catch(() => { }); }
      else { dl(); window.open((donor.phone ? waLink(donor.phone) : 'https://wa.me/') + '?text=' + encodeURIComponent(raseedMsg(a)), '_blank', 'noopener'); toast('Raseed downloaded — attach it in the chat'); }
    };
  }

  const tLabel = t => t === 'Not set' ? 'Not decided' : t;
  const tCls = t => 'tp-' + String(t).split(' ')[0];
  // ---------- Alumni (Sabiqeen) — one list, used by the Alumni page and Finance → Donors ----------
  const RELS = [['RUKAN', 'Rukan'], ['UWR', 'Umeedwar'], ['RFQ', 'Rafeeq'], ['NAZIM', 'Nazim (UET)']];
  const COUNTRIES = ['Saudi Arabia', 'UAE', 'UAE (Dubai)', 'UAE (Abu Dhabi)', 'Qatar', 'Middle East', 'Canada', 'Canada (Ottawa)', 'USA', 'UK', 'Germany', 'Australia', 'South Korea', 'Iraq', 'Japan', 'Turkey', 'Malaysia', 'China', 'Oman', 'Kuwait', 'Bahrain'];
  const isAbroad = d => COUNTRIES.includes(d.city) || (/^\+/.test(d.phone || '') && !/^\+92/.test(d.phone));
  const sesOf = s => { s = String(s || ''); const m = s.match(/^([A-Z]+)(?:-(\d{2}))?/), y = s.match(/^(?:19|20)(\d{2})\b/); return { dept: m && !/^\d/.test(s) ? m[1] : '', batch: m && m[2] ? m[2] : y ? y[1] : '' }; };
  const giving = d => !d.last ? 'never' : (Date.now() - new Date(d.last) < 365 * 864e5 ? 'giving' : 'stopped');
  const GIVE = { giving: 'Giving (last 12 months)', stopped: 'Stopped (gave before)', never: 'Never gave' };
  const relsOf = d => String(d.rel || '').split(/[,\s]+/).filter(Boolean);
  const tagsOf = d => String(d.tags || '').split(',').map(x => x.trim()).filter(Boolean);
  const AF = { q: '', rel: [], dept: '', batch: '', city: '', place: '', give: '', type: '', tag: '' };
  const afCount = () => ['dept', 'batch', 'city', 'place', 'give', 'type', 'tag'].filter(k => AF[k]).length + AF.rel.length;
  function afMatch(d) {
    const q = AF.q.toLowerCase(), s = sesOf(d.session);
    if (q && ![d.name, d.phone, d.phones, d.city, d.session, d.notes, d.tags].join(' ').toLowerCase().includes(q)) return false;
    if (AF.rel.length && !AF.rel.every(r => relsOf(d).includes(r))) return false;
    if (AF.dept && s.dept !== AF.dept) return false;
    if (AF.batch && s.batch !== AF.batch) return false;
    if (AF.city && d.city !== AF.city) return false;
    if (AF.place === 'abroad' && !isAbroad(d)) return false;
    if (AF.place === 'pakistan' && isAbroad(d)) return false;
    if (AF.give && (AF.give === 'due' ? !(d.type === 'Mahana' && !d.paidThisMonth) : giving(d) !== AF.give)) return false;
    if (AF.type && d.type !== AF.type) return false;
    if (AF.tag && !tagsOf(d).includes(AF.tag)) return false;
    return true;
  }
  async function renderAlumni() {
    if (!(hasPerm('finance') || isAdmin())) { location.hash = '#/app'; return; }
    shell('Alumni', 'Sabiqeen — everyone in one list', '<div class="spinner"></div>', '#/app');
    try { FN.d = await api('finance'); } catch (e) { document.querySelector('.main').innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
    FN.tab = 'donors';
    const main = document.querySelector('.main'); main.innerHTML = '<div id="fbody"></div>';
    drawDonors(document.getElementById('fbody'), FN.d);
    let fab = document.getElementById('fab'); if (!fab) { fab = document.createElement('button'); fab.id = 'fab'; fab.className = 'fab'; fab.setAttribute('aria-label', 'Add a person'); fab.innerHTML = I.plus; $app.appendChild(fab); }
    fab.onclick = () => openDonor(null);
  }
  function drawDonors(box, D) {
    const all = D.donors;
    const list = all.filter(afMatch).sort((x, y) => x.name.localeCompare(y.name));
    const quick = [['rel:RUKAN', '<i class="dot rv-RUKAN"></i>Rukan'], ['rel:UWR', '<i class="dot rv-UWR"></i>Umeedwar'], ['rel:RFQ', '<i class="dot rv-RFQ"></i>Rafeeq'], ['rel:NAZIM', '<i class="dot nzd">N</i>Nazim'], ['place:abroad', 'Abroad'], ['give:stopped', 'Stopped giving'], ['give:never', 'Never gave'], ['give:due', 'Mahana due']];
    const on = k => { const [f, v] = k.split(':'); return f === 'rel' ? AF.rel.includes(v) : AF[f] === v; };
    const act = [];
    if (AF.dept) act.push(['dept', 'Dept: ' + AF.dept]); if (AF.batch) act.push(['batch', 'Batch: ' + AF.batch]); if (AF.city) act.push(['city', AF.city]);
    if (AF.type) act.push(['type', tLabel(AF.type)]); if (AF.tag) act.push(['tag', '#' + AF.tag]); if (AF.place === 'pakistan') act.push(['place', 'In Pakistan']);
    const dueN = all.filter(d => d.type === 'Mahana' && !d.paidThisMonth && d.phone).length;
    box.innerHTML = `
      <div class="toolbar"><div class="search">${I.search}<input class="input" id="dq" placeholder="Search name, number, city" value="${esc(AF.q)}"></div>
        <button class="btn btn-sv sbtn" id="dflt" aria-label="Filters" title="Filters" style="position:relative">${I.filter || I.search}${afCount() ? `<span class="fbadge">${afCount()}</span>` : ''}</button>
        <button class="btn btn-sv sbtn" id="svD" aria-label="Save these to phone contacts" title="Save to phone contacts">${I.uplus}</button></div>
      <div class="chips">${quick.map(([k, l]) => `<button class="chip ${on(k) ? 'on' : ''}" data-qk="${k}">${l}</button>`).join('')}</div>
      ${act.length ? `<div class="chips">${act.map(([k, l]) => `<button class="chip on" data-rm="${k}">${esc(l)} ✕</button>`).join('')}<button class="chip" id="dclr">Clear all</button></div>` : ''}
      <div class="mhead"><span>${list.length} of ${all.length} people</span><span>${list.filter(d => d.phone).length} with number</span></div>
      ${AF.give === 'due' && dueN ? `<button class="banner" id="remind">${I.wa}<span>Send this month's reminder to ${dueN}</span>${I.send}</button>` : ''}
      <div class="rows">${list.slice(0, FN.lim || 150).map(donorRow).join('') || `<div class="empty">${I.users}<div>No one matches these filters</div></div>`}</div>
      ${list.length > (FN.lim || 150) ? `<button class="btn btn-sv btn-block" id="dmore">Show all ${list.length}</button>` : ''}`;
    const redraw = () => drawDonors(box, D);
    box.querySelectorAll('[data-qk]').forEach(b => b.onclick = () => { const [f, v] = b.dataset.qk.split(':'); if (f === 'rel') AF.rel = AF.rel.includes(v) ? AF.rel.filter(x => x !== v) : AF.rel.concat(v); else AF[f] = AF[f] === v ? '' : v; redraw(); });
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { AF[b.dataset.rm] = ''; redraw(); });
    const clr = document.getElementById('dclr'); if (clr) clr.onclick = () => { Object.assign(AF, { rel: [], dept: '', batch: '', city: '', place: '', give: '', type: '', tag: '' }); redraw(); };
    document.getElementById('dflt').onclick = () => openFilters(D, redraw);
    const more = document.getElementById('dmore'); if (more) more.onclick = () => { FN.lim = 5000; redraw(); };
    box.querySelectorAll('[data-dn]').forEach(b => b.onclick = e => { if (e.target.closest('a')) return; openDonorCard(all.find(d => d.id === b.dataset.dn)); });
    document.getElementById('svD').onclick = () => saveAll(list.filter(d => d.phone).map(d => ({ name: d.name + (d.session ? ' ' + d.session : '') + ' UET Sabiq', phone: d.phone })), 'UET Sabiqeen');
    const rm = document.getElementById('remind'); if (rm) rm.onclick = () => openReminder(all.filter(d => d.type === 'Mahana' && !d.paidThisMonth && d.phone));
    const dq = document.getElementById('dq'); dq.oninput = () => { AF.q = dq.value; clearTimeout(dq._t); dq._t = setTimeout(() => { redraw(); const n = document.getElementById('dq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
  }
  function openFilters(D, done) {
    const all = D.donors, uniq = a => [...new Set(a.filter(Boolean))].sort((x, y) => String(x).localeCompare(String(y)));
    const depts = uniq(all.map(d => sesOf(d.session).dept)), batches = uniq(all.map(d => sesOf(d.session).batch)).sort((a, b) => ((+a < 50 ? 100 : 0) + +a) - ((+b < 50 ? 100 : 0) + +b));
    const cities = uniq(all.map(d => d.city)), tags = uniq(all.flatMap(tagsOf));
    const T = Object.assign({}, AF, { rel: AF.rel.slice() });
    const opt = (id, label, arr, cur, fmt) => `<div class="field"><label>${label}</label><select class="input" id="${id}"><option value="">Any</option>${arr.map(v => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(fmt ? fmt(v) : v)}</option>`).join('')}</select></div>`;
    const s = sheet(`<h3>Filters</h3><div class="subt">Use as many as you like together.</div>
      <label class="lbl2">Relation with Jamiat</label><div class="chips" style="flex-wrap:wrap">${RELS.map(([k, l]) => `<button class="chip ${T.rel.includes(k) ? 'on' : ''}" data-fr="${k}">${l}</button>`).join('')}</div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${opt('fdp', 'Department', depts, T.dept)}${opt('fbt', 'Batch / session', batches, T.batch, v => "'" + v)}</div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${opt('fpl', 'Where', ['pakistan', 'abroad'], T.place, v => v === 'abroad' ? 'Abroad' : 'In Pakistan')}${opt('fct', 'City / country', cities, T.city)}</div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${opt('fgv', 'Ayanat', ['giving', 'stopped', 'never', 'due'], T.give, v => v === 'due' ? 'Mahana — not paid this month' : GIVE[v])}${opt('fty', 'Donor type', D.types, T.type, tLabel)}</div>
      ${tags.length ? opt('ftg', 'Tag', tags, T.tag, v => '#' + v) : '<div class="hint" style="text-align:left">Tags: open a person → Edit → add a tag (e.g. PEF, Special). Then you can filter by it here.</div>'}
      <div class="ibar"><button class="btn btn-sv" id="fclr">Clear all</button><button class="btn btn-blue" id="fok">Show</button></div>`);
    s.querySelectorAll('[data-fr]').forEach(b => b.onclick = () => { const v = b.dataset.fr; T.rel = T.rel.includes(v) ? T.rel.filter(x => x !== v) : T.rel.concat(v); b.classList.toggle('on'); });
    s.querySelector('#fclr').onclick = () => { Object.assign(AF, { rel: [], dept: '', batch: '', city: '', place: '', give: '', type: '', tag: '' }); s.remove(); done(); };
    s.querySelector('#fok').onclick = () => {
      const v = id => (s.querySelector('#' + id) || {}).value || '';
      Object.assign(AF, { rel: T.rel, dept: v('fdp'), batch: v('fbt'), place: v('fpl'), city: v('fct'), give: v('fgv'), type: v('fty'), tag: v('ftg') });
      s.remove(); done();
    };
  }
  function donorRow(d) {
    const g = giving(d), r = relsOf(d), main = r.find(x => x !== 'NAZIM') || '';
    const meta = [d.session, d.city].filter(Boolean).join(' · ');
    const ay = g === 'giving' ? `${rs(d.lastAmount)} · ${since(d.last) === 'today' ? 'today' : since(d.last) + ' ago'}` : g === 'stopped' ? `Stopped · last ${since(d.last)} ago` : 'No ayanat yet';
    return `<div class="frow prow2" data-dn="${esc(d.id)}"><span class="av rv-${main || 'NONE'}">${esc(initials(d.name))}${r.includes('NAZIM') ? '<i class="nz">N</i>' : ''}</span>
      <span class="tx"><b>${esc(d.name)}</b>${meta ? `<small>${esc(meta)}</small>` : ''}<small class="gv gv-${g}"><i></i>${esc(ay)}</small></span>
      ${d.phone ? `<a class="rb" href="${waLink(d.phone)}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.wa}</a>` : ''}</div>`;
  }
  function openDonorCard(d) {
    const mine = FN.d.ayanat.filter(a => a.donorId === d.id), g = giving(d);
    const nums = [d.phone].concat(String(d.phones || '').split('/').map(x => x.trim())).filter(Boolean);
    const s = sheet(`<div class="shead"><span class="av big">${esc(initials(d.name))}</span><div style="flex:1;min-width:0"><h3>${esc(d.name)}</h3><div class="subt" style="margin:0">${[d.session, d.city].filter(Boolean).map(esc).join(' · ') || '—'}</div></div></div>
      ${relsOf(d).length || tagsOf(d).length ? `<div class="chips" style="flex-wrap:wrap;margin-top:8px">${relsOf(d).map(x => `<span class="tpill rl-${x}" style="margin:0">${x}</span>`).join('')}${tagsOf(d).map(t => `<span class="tpill" style="margin:0">#${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="ibar">${d.phone ? `<a class="btn btn-wa" href="${waLink(d.phone)}" target="_blank" rel="noopener">${I.wa}WhatsApp</a><a class="btn btn-call" href="tel:${esc(d.phone)}">${I.phone}Call</a>${svBtn({ name: d.name + (d.session ? ' ' + d.session : '') + ' UET Sabiq', phone: d.phone }, 'btn btn-sv')}` : ''}<button class="btn btn-sv" id="ded">${I.file}Edit</button></div>
      ${nums.length > 1 ? `<div class="kv2" style="margin-bottom:8px">${nums.map((n, i) => `<span>${i ? 'Other' : 'Main'}</span><b><a href="tel:${esc(n)}">${esc(n)}</a> · <a href="${waLink(n)}" target="_blank" rel="noopener">WhatsApp</a></b>`).join('')}</div>` : ''}
      <div class="dstats"><div><b>${d.last ? rs(d.lastAmount) : '—'}</b><span>${d.last ? 'Last · ' + esc(fdate(d.last)) : 'No ayanat yet'}</span></div><div><b>${rs(d.year)}</b><span>This year</span></div><div><b class="${g === 'stopped' ? 'redt' : g === 'giving' ? 'greent' : ''}">${g === 'giving' ? 'Giving' : g === 'stopped' ? 'Stopped' : 'Never'}</b><span>${d.count} raseed${d.count === 1 ? '' : 's'}</span></div></div>
      ${hasPerm('finance') ? `<label class="lbl2">Donor type</label><div class="chips" id="dty">${FN.d.types.map(t => `<button class="chip ${d.type === t ? 'on' : ''}" data-t="${t}">${tLabel(t)}</button>`).join('')}</div>` : ''}
      ${d.notes ? `<div class="inote">${esc(d.notes)}</div>` : ''}
      ${hasPerm('finance') ? `<button class="btn btn-blue btn-block" id="dnr" style="margin-top:12px">${I.plus} New raseed for ${esc(d.name.split(' ')[0])}</button>` : ''}
      ${mine.length ? `<div class="mhead"><span>Raseeds</span></div><div class="rows">${mine.slice(0, 10).map(ayRow).join('')}</div>` : ''}`);
    s.querySelectorAll('[data-t]').forEach(b => b.onclick = async () => {
      const old = d.type; d.type = b.dataset.t; s.querySelectorAll('[data-t]').forEach(c => c.classList.toggle('on', c === b));
      try { await api('saveDonor', { donor: d }); toast(d.name + ' → ' + tLabel(d.type)); drawDonors(document.getElementById('fbody'), FN.d); } catch (e) { d.type = old; toast(e.message); }
    });
    s.querySelector('#ded').onclick = () => { s.remove(); openDonor(d); };
    const nr = s.querySelector('#dnr'); if (nr) nr.onclick = () => { s.remove(); openNewRaseed(d); };
    s.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { s.remove(); openRaseed(FN.d.ayanat.find(a => a.id === b.dataset.rv)); });
  }
  function openDonor(d) {
    const D = FN.d, uniq = a => [...new Set(a.filter(Boolean))].sort();
    let rel = d ? relsOf(d) : [];
    const s = sheet(`<h3>${d ? 'Edit ' + esc(d.name) : 'Add a person'}</h3>
      <div class="field"><label>Name</label><input class="input" id="dn" value="${esc(d ? d.name : '')}"></div>
      <div class="field"><label>Phone (WhatsApp)</label><input class="input" id="dp" inputmode="tel" value="${esc(d ? d.phone : '')}" placeholder="03xx xxxxxxx or +966…"></div>
      <div class="field"><label>Other numbers</label><input class="input" id="dps" value="${esc(d ? d.phones : '')}" placeholder="separate with /"></div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div class="field"><label>Session</label><input class="input" id="dse" value="${esc(d ? d.session : '')}" placeholder="ME-85, CIV-83-S"></div>
        <div class="field"><label>City / country</label><input class="input" id="dct" list="dctl" value="${esc(d ? d.city : '')}"><datalist id="dctl">${uniq(D.donors.map(x => x.city).concat(COUNTRIES)).map(c => `<option value="${esc(c)}">`).join('')}</datalist></div></div>
      <label class="lbl2">Relation with Jamiat</label><div class="chips" style="flex-wrap:wrap">${RELS.map(([k, l]) => `<button class="chip ${rel.includes(k) ? 'on' : ''}" data-rl="${k}">${l}</button>`).join('')}</div>
      <div class="field" style="margin-top:10px"><label>Tags</label><input class="input" id="dtg" list="dtgl" value="${esc(d ? d.tags : '')}" placeholder="e.g. PEF, Special — separate with commas"><datalist id="dtgl">${uniq(D.donors.flatMap(tagsOf)).map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
      ${hasPerm('finance') ? `<div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="field"><label>Donor type</label>${sel('dty', D.types.map(t => [t, tLabel(t)]), d ? d.type : 'Not set')}</div>
      <div class="field"><label>Monthly (if Mahana)</label><input class="input" id="dm" inputmode="numeric" value="${d && d.monthly ? d.monthly : ''}"></div></div>` : ''}
      <div class="field"><label>Notes</label><input class="input" id="dno" value="${esc(d ? d.notes : '')}" placeholder="e.g. office, who knows him"></div>
      <button class="btn btn-blue btn-block" id="dsv">Save</button>${d && hasPerm('finance') ? `<button class="btn btn-rm btn-block" id="ddl" style="margin-top:8px">${I.trash} Remove from list</button>` : ''}`);
    s.querySelectorAll('[data-rl]').forEach(b => b.onclick = () => { const v = b.dataset.rl; rel = rel.includes(v) ? rel.filter(x => x !== v) : rel.concat(v); b.classList.toggle('on'); });
    const v = id => (s.querySelector('#' + id) || {}).value;
    s.querySelector('#dsv').onclick = async () => {
      const body = { id: d ? d.id : '', name: v('dn'), phone: v('dp'), phones: v('dps'), session: (v('dse') || '').trim().toUpperCase(), city: v('dct'), rel: RELS.map(r => r[0]).filter(r => rel.includes(r)).join(','),
        tags: (v('dtg') || '').split(',').map(x => x.trim()).filter(Boolean).join(', '), type: v('dty') !== undefined ? v('dty') : (d ? d.type : 'Not set'), monthly: v('dm') !== undefined ? v('dm') : (d ? d.monthly : ''), notes: v('dno') };
      try { await api('saveDonor', { donor: body }); s.remove(); toast('Saved'); finReload(); } catch (e) { toast(e.message); }
    };
    const dl = s.querySelector('#ddl'); if (dl) dl.onclick = async () => { if (!window.confirm('Remove ' + d.name + ' from the list?')) return; try { await api('deleteDonor', { id: d.id }); s.remove(); toast('Removed'); finReload(); } catch (e) { toast(e.message); } };
  }
  function openReminder(list) {
    const mon = new Date().toLocaleString('en-US', { month: 'long' });
    let i = 0, tpl = FN.d.reminder;
    const fill = d => tpl.replace(/\{naam\}/g, d.name).replace(/\{mahina\}/g, mon).replace(/\{raqam\}/g, d.monthly ? rs(d.monthly) : '');
    const s = sheet(`<h3>Monthly reminder — ${esc(mon)}</h3>
      <div class="field"><label>Message (you can change it every month)</label><textarea class="input capta" id="rtp" rows="5">${esc(tpl)}</textarea>
      <div class="hint" style="text-align:left">{naam} = name · {mahina} = month · {raqam} = monthly amount</div></div>
      <button class="btn btn-sv btn-block" id="rts">Save this message</button>
      <div id="rstep" style="margin-top:14px"></div>`);
    const step = () => {
      const box = s.querySelector('#rstep');
      if (i >= list.length) { box.innerHTML = `<div class="notice">${I.check} Done — ${list.length} reminders.</div>`; return; }
      const d = list[i];
      box.innerHTML = `<div class="acard"><div class="who"><b>${i + 1} of ${list.length}: ${esc(d.name)}</b><span>${esc(d.phone)}</span></div>
        <div class="inote" style="white-space:pre-wrap">${esc(fill(d))}</div>
        <div class="actions"><button class="btn btn-wa" id="rgo">${I.wa} Send on WhatsApp</button><button class="btn btn-sv" id="rskip">Skip</button></div></div>`;
      box.querySelector('#rgo').onclick = () => { window.open(waLink(d.phone) + '?text=' + encodeURIComponent(fill(d)), '_blank', 'noopener'); api('markReminded', { ids: [d.id] }).catch(() => { }); d.reminded = new Date().toISOString(); i++; step(); };
      box.querySelector('#rskip').onclick = () => { i++; step(); };
    };
    s.querySelector('#rtp').oninput = () => { tpl = s.querySelector('#rtp').value; step(); };
    s.querySelector('#rts').onclick = async () => { try { await api('saveFinConfig', { reminder: tpl }); FN.d.reminder = tpl; toast('Message saved'); } catch (e) { toast(e.message); } };
    step();
  }

  function drawBooks(box, D) {
    const pad = n => String(n).padStart(6, '0');
    const known = D.books.map(b => b.book), unreg = [...new Set(D.ayanat.filter(a => a.book && !known.includes(a.book)).map(a => a.book))];
    box.innerHTML = `${unreg.length ? `<div class="notice">Raseeds were entered from book ${unreg.map(esc).join(', ')} — add ${unreg.length > 1 ? 'these books' : 'this book'} here so the app can check missing numbers.</div>` : ''}
      <div class="list">${D.books.map(b => `<div class="acard"><div class="row1"><div class="who"><b>Book ${esc(b.book)}</b><span>${b.from ? pad(b.from) + ' – ' + pad(b.to) : 'Numbers not written'}${b.issuedTo ? ' · with ' + esc(b.issuedTo) : ''}</span></div><span class="status ${b.status === 'Open' ? 'st-contacted' : 'st-closed'}">${esc(b.status)}</span></div>
        ${b.from ? `<div class="bp"><span>Used ${b.used} of ${b.to - b.from + 1}</span><div class="progress"><i style="width:${pct(b.used, b.to - b.from + 1)}%"></i></div></div>` : ''}
        ${b.gaps.length ? `<button class="errline gapbtn" data-gp="${esc(b.book)}">${b.gaps.length} raseed number${b.gaps.length > 1 ? 's' : ''} not entered yet ›</button>` : ''}
        ${b.notes ? `<div class="inote">${esc(b.notes)}</div>` : ''}
        <div class="actions"><button class="btn btn-sv" data-be="${esc(b.book)}">Edit</button></div></div>`).join('') || `<div class="empty">${I.book}<div>No raseed books added yet</div></div>`}</div>`;
    box.querySelectorAll('[data-gp]').forEach(x => x.onclick = () => { const b = D.books.find(y => y.book === x.dataset.gp); sheet(`<h3>Book ${esc(b.book)}</h3><div class="subt">These numbers come before the last raseed entered, but are not in the app yet. Enter them, or mark them cancelled if they were spoiled.</div><div class="gapgrid">${b.gaps.map(n => `<span>${pad(n)}</span>`).join('')}</div>`); });
    box.querySelectorAll('[data-be]').forEach(b => b.onclick = () => openBook(D.books.find(x => x.book === b.dataset.be)));
  }
  function openBook(b) {
    const s = sheet(`<h3>${b ? 'Edit book ' + esc(b.book) : 'Add a raseed book'}</h3>
      <div class="field"><label>Book no.</label><input class="input" id="bn" value="${esc(b ? b.book : '')}"></div>
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="field"><label>First raseed no.</label><input class="input" id="bf" inputmode="numeric" value="${b && b.from ? b.from : ''}" placeholder="023451"></div>
      <div class="field"><label>Last raseed no.</label><input class="input" id="bt" inputmode="numeric" value="${b && b.to ? b.to : ''}" placeholder="023500"></div></div>
      <div class="field"><label>Who has it</label><input class="input" id="bi" value="${esc(b ? b.issuedTo : '')}" placeholder="e.g. Nazim Main Block"></div>
      <div class="field"><label>Status</label>${sel('bs', ['Open', 'Closed'], b ? b.status : 'Open')}</div>
      <div class="field"><label>Notes</label><input class="input" id="bno" value="${esc(b ? b.notes : '')}"></div>
      <button class="btn btn-blue btn-block" id="bsv">Save</button>`);
    s.querySelector('#bsv').onclick = async () => {
      const body = { old: b ? b.book : '', book: s.querySelector('#bn').value, from: s.querySelector('#bf').value.replace(/\D/g, ''), to: s.querySelector('#bt').value.replace(/\D/g, ''), issuedTo: s.querySelector('#bi').value, status: s.querySelector('#bs').value, notes: s.querySelector('#bno').value };
      try { await api('saveBook', { book: body }); s.remove(); toast('Saved'); finReload(); } catch (e) { toast(e.message); }
    };
  }

  // ---------- contact list (event people by zone) ----------
  const fixPh = p => { let d = String(p.phone || '').replace(/\D/g, ''); if (d.length === 10 && d[0] === '3') d = '0' + d; if (d.length === 12 && d.indexOf('92') === 0) d = '0' + d.slice(2); if (d) p.phone = d; return p; };
  const CL = { q: '', only: 'all', zone: 'all', event: 'all', open: {} };
  async function renderContacts() {
    if (!(isAdmin() || hasPerm('requests'))) { location.hash = '#/app'; return; }
    const seg = route().split('/')[3]; CL.event = seg ? decodeURIComponent(seg) : 'all';
    const ev = CL.event !== 'all';
    shell(ev ? CL.event : 'All participants', ev ? 'Everyone who took part' : 'Not yet in Tanzeem', '<div class="spinner"></div>', '#/app/events');
    try { const [b, a] = await Promise.all([api('eventPeople'), api('events'), loadMeta()]); EV.people = (b.people || []).map(fixPh); EV.statuses = b.statuses || []; EV.events = a.events || []; } catch (e) { toast(e.message); }
    drawContacts();
  }
  const isMoved = p => (p.moved || []).length > 0;
  function clBase() {
    // jo Tanzeem mein aa gaya ya jis ne membership form bhar diya, woh yahan nahi dikhta
    return EV.people.filter(p => (p._justMoved || (!p.member && !p.app && p.status !== 'Joined')) && (CL.event === 'all' || p.parts.some(x => x.e === CL.event)));
  }
  function clRows() {
    return clBase().filter(p => {
      if (CL.only === 'not' && (p.member || p.status !== 'Not contacted')) return false;
      if (CL.only === 'done' && (p.member || p.status === 'Not contacted')) return false;
      if (CL.only === 'unmoved' && (p.member || isMoved(p))) return false;
      if (CL.zone !== 'all' && p.zone !== CL.zone) return false;
      if (CL.q && ![p.name, p.phone, p.reg, p.dept].join(' ').toLowerCase().includes(CL.q.toLowerCase())) return false;
      return true;
    });
  }
  // which section a row is shown under: admin → department block; zone nazim → their own zone
  const clZone = p => isAdmin() ? (p.zone || 'Others') : S.user.zone;
  function toTanzeem(p, after) {
    const s = sheet(`<h3>Move ${esc(p.name)} to Tanzeem</h3><div class="subt">What has he become?</div>
      <div class="lvpick">${LEVELS.map(l => `<button class="btn ${LEVEL_CLASS[l]}" data-lvp="${l}"><b>${l === 'Umeedwar' ? 'Umeedwar-e-Rukniyat' : l}</b></button>`).join('')}</div>`);
    s.querySelectorAll('[data-lvp]').forEach(b => b.onclick = async () => {
      s.querySelectorAll('[data-lvp]').forEach(x => x.disabled = true);
      try { const j = await api('personToMember', { pid: p.pid, level: b.dataset.lvp }); p.member = { id: j.id, level: b.dataset.lvp, status: 'Active' }; p.status = 'Joined'; p._justMoved = true; s.remove(); toast(p.name + ' added to Tanzeem as ' + b.dataset.lvp); (after || drawContacts)(); }
      catch (e) { toast(e.message); s.querySelectorAll('[data-lvp]').forEach(x => x.disabled = false); }
    });
  }
  function rowActions(p) {
    const out = [];
    if (p.phone) out.push(`<a class="mvb c" href="tel:${esc(p.phone)}">${I.phone}<span class="bl">Call</span></a><a class="mvb w" href="${waLink(p.phone)}" target="_blank" rel="noopener">${I.wa}<span class="bl">WhatsApp</span></a>${svBtn(p, 'mvb s')}`);
    if (p.member) return out.join('');
    const mv = p.moved || [];
    if (hasPerm('tanzeem')) out.push(`<button class="mvb t" data-tz="${esc(p.pid)}">${I.users} Move to Tanzeem</button>`);
    const ksk = p.zone === 'KSK Campus' || /ksk|kala|kaku/i.test(p.campus || '');
    if (!(ksk || mv.includes('Hostel Zone') || ['Girls', 'Others', 'Hostel Zone'].includes(p.zone) || (!isAdmin() && S.user.zone === 'Hostel Zone')))
      out.push(`<button class="mvb h" data-mv="hostel" data-pid="${esc(p.pid)}">${I.send} Move to Hostel Zone</button>`);
    return `<span class="rbtns">${out.join('')}</span>`;
  }
  function drawContacts() {
    const base = clBase(), rows = clRows(), evMode = CL.event !== 'all';
    const zonesAll = [...new Set(base.map(clZone))].sort((a, b) => zoneOrder().indexOf(a) - zoneOrder().indexOf(b));
    const order = zonesAll.filter(z => rows.some(p => clZone(p) === z));
    const notIn = base.filter(p => !p.member), notC = notIn.filter(p => p.status === 'Not contacted').length;
    const evAll = EV.people.filter(p => CL.event === 'all' || p.parts.some(x => x.e === CL.event));
    const hidTz = evAll.filter(p => p.member && !p._justMoved).length, hidApp = evAll.filter(p => !p.member && p.app).length;

    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="kpis">
        <div class="kpi blue"><b>${notIn.length}</b><span>To reach</span></div>
        <div class="kpi green"><b>${notIn.length - notC}</b><span>Contacted</span></div>
        <div class="kpi red"><b>${notC}</b><span>Not contacted</span></div>
      </div>
      ${hidTz || hidApp ? `<div class="hint" style="text-align:left;margin:-4px 2px 10px">Hidden: ${hidTz} already in Tanzeem · ${hidApp} filled the membership form</div>` : ''}
      <div class="toolbar"><div class="search">${I.search}<input class="input" id="cq" placeholder="Search name, reg. no., phone" value="${esc(CL.q)}"></div><button class="btn btn-sm btn-call" id="csv" style="flex:none">${I.download} Excel</button></div>
      ${clRows().some(p => p.phone) ? `<button class="btn btn-sv btn-block" id="svall" style="margin:-4px 0 12px">${I.plus} Save all ${clRows().filter(p => p.phone).length} to phone contacts</button>` : ''}
      ${!evMode && EV.events.length > 1 ? `<div class="chips">${EV.events.map(e => `<button class="chip" data-gev="${esc(e.name)}">${esc(evShort(e.name))}</button>`).join('')}</div>` : ''}
      <div class="chips">${[['all', 'All', notIn.length], ['done', 'Contacted', notIn.length - notC], ['not', 'Not contacted', notC]].map(([k, l, n]) => `<button class="chip ${CL.only === k ? 'on' : ''}" data-only="${k}">${l}<span class="n">${n}</span></button>`).join('')}</div>
      ${isAdmin() && zonesAll.length > 1 ? `<div class="chips">${['all', ...zonesAll].map(z => `<button class="chip ${CL.zone === z ? 'on' : ''}" data-cz="${esc(z)}">${z === 'all' ? 'All zones' : esc(z)}<span class="n">${z === 'all' ? base.length : base.filter(p => clZone(p) === z).length}</span></button>`).join('')}</div>` : ''}
      ${!rows.length ? `<div class="empty">${I.users}<div>No one here yet</div></div>` : ''}
      ${order.map(z => { const list = rows.filter(p => clZone(p) === z).sort((a, b) => (!!a.member - !!b.member) || (a.status === 'Not contacted' ? 0 : 1) - (b.status === 'Not contacted' ? 0 : 1) || (a.dept || 'zzz').localeCompare(b.dept || 'zzz') || a.name.localeCompare(b.name)); const open = CL.open[z] !== false; return `
        <div class="clz"><button class="clh" data-tg="${esc(z)}"><b>${esc(z)}</b><span>${list.length} people · ${list.filter(p => !p.member && p.status === 'Not contacted').length} not contacted</span><i>${open ? '−' : '+'}</i></button>
        ${open ? `<div class="clt"><div class="clr head"><span>Name</span><span>Department</span><span>Reg. no.</span><span>Events</span><span>Contact</span></div>
          ${list.map(p => `<div class="clr" data-cp="${esc(p.pid)}"><span class="nm"><b>${esc(p.name || '—')}</b>${p.phone ? `<a href="tel:${esc(p.phone)}">${esc(p.phone)}</a>` : ''}${p.hostel ? `<small>${esc(p.hostel)}</small>` : ''}</span><span class="dp">${esc(p.dept || '—')}</span><span class="rg">${esc(p.reg || '—')}</span>
            <span class="ev">${p.parts.map(x => `<i>${esc(evShort(x.e))} · ${esc(x.l)}</i>`).join('')}</span>
            <span class="ct">${p.member ? `<em class="status lvpill ${LEVEL_CLASS[p.member.level]}">${esc(p.member.level)}</em>` : `<em class="status ${ST_P[p.status] || 'st-closed'}">${esc(p.status)}</em>`}${(p.moved || []).includes('Hostel Zone') && !p.member ? `<small class="mvd">Also in Hostel Zone</small>` : ''}${rowActions(p)}</span></div>`).join('')}</div>` : ''}</div>`; }).join('')}`;
    main.querySelectorAll('[data-only]').forEach(b => b.onclick = () => { CL.only = b.dataset.only; drawContacts(); });
    main.querySelectorAll('[data-cz]').forEach(b => b.onclick = () => { CL.zone = b.dataset.cz; drawContacts(); });
    main.querySelectorAll('[data-gev]').forEach(b => b.onclick = () => { CL.zone = 'all'; CL.only = 'all'; location.hash = '#/app/contacts/' + encodeURIComponent(b.dataset.gev); });
    main.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { CL.open[b.dataset.tg] = CL.open[b.dataset.tg] === false; drawContacts(); });
    main.querySelectorAll('[data-cp]').forEach(r => r.onclick = e => { if (e.target.closest('a,button')) return; openPerson(EV.people.find(p => p.pid === r.dataset.cp), drawContacts); });
    main.querySelectorAll('[data-mv]').forEach(b => b.onclick = e => { e.stopPropagation(); const p = EV.people.find(x => x.pid === b.dataset.pid); if (b.dataset.mv === 'hostel' && !p.hostel) return openPerson(p, drawContacts); movePeople([p], b.dataset.mv, '', drawContacts); });
    main.querySelectorAll('[data-tz]').forEach(b => b.onclick = e => { e.stopPropagation(); toTanzeem(EV.people.find(x => x.pid === b.dataset.tz), drawContacts); });
    const sva0 = document.getElementById('svall'); if (sva0) sva0.onclick = () => saveAll(clRows(), (CL.event === 'all' ? 'UET J participants' : CL.event) + (CL.zone !== 'all' ? ' ' + CL.zone : ''));
    document.getElementById('csv').onclick = () => {
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const lines = [['Zone', 'Name', 'Department', 'Reg No', 'Phone', 'Hostel', 'Events', 'Contact status', 'In Tanzeem', 'Note'].map(q).join(',')]
        .concat(clRows().map(p => [clZone(p), p.name, p.dept, p.reg, p.phone, p.hostel, p.parts.map(x => x.e + ' - ' + x.l).join('; '), p.status, p.member ? p.member.level : '', p.note].map(q).join(',')));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' })); a.download = (CL.event === 'all' ? 'Contact list' : CL.event) + '.csv'; a.click();
    };
    const c = document.getElementById('cq');
    c.oninput = () => { CL.q = c.value; clearTimeout(c._t); c._t = setTimeout(() => { const pos = c.selectionStart; drawContacts(); const n = document.getElementById('cq'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
  }


  // ---------- messages ----------
  const MS = { list: [], people: [] };
  async function renderMessages() {
    const id = route().split('/')[3];
    if (id) return renderThread(decodeURIComponent(id));
    shell('Messages', 'Notices & discussions', '<div class="spinner"></div>', '#/app');
    try { const j = await api('inbox'); MS.list = j.messages || []; S.unread = j.unread || 0; } catch (e) { toast(e.message); }
    const main = document.querySelector('.main');
    const canSend = isAdmin() || S.user.role === 'zone';
    main.innerHTML = `${canSend ? `<button class="btn btn-blue btn-block" id="newMsg" style="margin-bottom:14px">${I.send} New message</button>` : ''}
      <div class="list">${MS.list.map(m => `<a class="acard msg ${m.unread ? 'unread' : ''}" href="#/app/messages/${encodeURIComponent(m.id)}">
        <div class="row1"><div class="avatar ${m.type === 'discussion' ? 'lv-r' : ''}">${m.type === 'discussion' ? I.users : I.megaphone}</div>
          <div class="who"><b>${esc(m.title || m.body.slice(0, 40))}</b><span>${m.mine ? 'To ' + esc(m.audience) : 'From ' + esc(m.fromName)} · ${esc(ago(m.time))}</span></div>${m.unread ? '<span class="status st-new">New</span>' : ''}</div>
        <div class="mbody">${esc(m.body.length > 140 ? m.body.slice(0, 140) + '…' : m.body)}</div>
        <div class="meta">${m.type === 'discussion' ? `<span>${m.replies} ${m.replies === 1 ? 'reply' : 'replies'}</span>` : '<span>Notice</span>'}${m.seen !== null ? `<span>Seen by <i>${m.seen}/${m.total}</i></span>` : ''}</div></a>`).join('')
        || `<div class="empty">${I.megaphone}<div>No messages yet</div></div>`}</div>`;
    const nb = document.getElementById('newMsg'); if (nb) nb.onclick = openCompose;
  }
  async function openCompose() {
    if (!MS.people.length) { try { MS.people = (await api('msgPeople')).people || []; } catch (e) { return toast(e.message); } await loadMeta(); }
    const zones = isAdmin() ? [...new Set(realZones().concat(['Girls']))] : [S.user.zone];
    let kind = isAdmin() ? 'all' : 'zone', zone = zones[0], type = 'notice'; const pick = new Set();
    const s = sheet(`<h3>New message</h3><div class="subt">Goes to everyone in the group who has an app account.</div>
      <div class="field"><label>Send to</label><div class="opts" id="kinds">${(isAdmin() ? [['all', 'Whole Tanzeem']] : []).concat([['zone', isAdmin() ? 'A zone / block' : 'My zone team'], ['users', 'Specific people']]).map(([k, l]) => `<button class="opt ${k === kind ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div></div>
      <div id="audBox"></div>
      <div class="field"><label>Type</label><div class="opts">${[['notice', 'Notification only'], ['discussion', 'Allow replies']].map(([k, l]) => `<button class="opt ${k === type ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div></div>
      <div class="field"><label>Title</label><input class="input" id="mt" placeholder="e.g. Ijtima-e-Rufaqa on Friday"></div>
      <div class="field"><label>Message</label><textarea class="input" id="mb" style="min-height:120px"></textarea></div>
      <div class="hint" id="cnt" style="text-align:left;margin-bottom:10px"></div>
      <button class="btn btn-navy btn-block" id="msend">${I.send} Send</button>`);
    const count = () => {
      const ppl = MS.people;
      const n = kind === 'all' ? ppl.length : kind === 'zone' ? ppl.filter(p => p.zone === zone).length : pick.size;
      s.querySelector('#cnt').textContent = n + (n === 1 ? ' person' : ' people') + ' with an app account will get this.';
    };
    const drawAud = () => {
      const box = s.querySelector('#audBox');
      if (kind === 'zone') box.innerHTML = isAdmin() ? `<div class="field"><label>Zone</label><div class="opts">${zones.map(z => `<button class="opt ${z === zone ? 'on' : ''}" data-z="${esc(z)}">${esc(z)}</button>`).join('')}</div></div>` : '';
      else if (kind === 'users') box.innerHTML = `<div class="field"><label>People (${pick.size} selected)</label><input class="input" id="pf" placeholder="Search name" style="margin-bottom:8px"><div class="plist">${MS.people.map(p => `<button class="opt ${pick.has(p.username) ? 'on' : ''}" data-u="${esc(p.username)}">${esc(p.name || p.username)} <small>${esc(p.zone === 'ALL' ? 'Nazim-e-Jamia' : p.zone)}</small></button>`).join('')}</div></div>`;
      else box.innerHTML = '';
      box.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zone = b.dataset.z; drawAud(); });
      box.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = b.dataset.u; pick.has(u) ? pick.delete(u) : pick.add(u); b.classList.toggle('on'); box.querySelector('label').textContent = `People (${pick.size} selected)`; count(); });
      const pf = box.querySelector('#pf'); if (pf) pf.oninput = () => box.querySelectorAll('[data-u]').forEach(b => b.style.display = b.textContent.toLowerCase().includes(pf.value.toLowerCase()) ? '' : 'none');
      count();
    };
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; s.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); drawAud(); });
    s.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { type = b.dataset.t; s.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); });
    drawAud();
    s.querySelector('#msend').onclick = async () => {
      const b = s.querySelector('#msend'); b.disabled = true;
      const audience = kind === 'all' ? { kind: 'all' } : kind === 'zone' ? { kind: 'zone', zone } : { kind: 'users', users: [...pick] };
      try { const j = await api('sendMessage', { audience, type, title: s.querySelector('#mt').value, body: s.querySelector('#mb').value }); s.remove(); toast('Sent to ' + j.count + ' people'); renderMessages(); }
      catch (e) { toast(e.message); b.disabled = false; }
    };
  }
  async function renderThread(id) {
    shell('Message', '', '<div class="spinner"></div>', '#/app/messages');
    let j; try { j = await api('thread', { id }); } catch (e) { toast(e.message); return; }
    const m = j.message, main = document.querySelector('.main');
    main.innerHTML = `<div class="acard"><div class="who"><b style="font-size:17px">${esc(m.title)}</b><span>${m.mine ? 'To ' + esc(m.audience) : 'From ' + esc(m.fromName)} · ${esc(fmtDate(m.time))}</span></div>
        <div class="mbody full">${esc(m.body)}</div>
        ${j.seenBy ? `<details class="seen"><summary>Seen by ${j.seenBy.length} · not yet ${j.notSeen.length}</summary><div>${j.seenBy.map(n => `<span class="ok">${esc(n)}</span>`).join('')}${j.notSeen.map(n => `<span>${esc(n)}</span>`).join('')}</div></details>` : ''}</div>
      ${m.type === 'discussion' ? `<h3 class="h-sec">Replies</h3><div class="replies">${j.replies.map(r => `<div class="rp ${r.mine ? 'mine' : ''}"><b>${esc(r.name)}</b><div>${esc(r.text)}</div><small>${esc(ago(r.time))}</small></div>`).join('') || '<div class="hint">No replies yet</div>'}</div>
        ${j.canReply ? `<div class="rbox"><textarea class="input" id="rt" placeholder="Write a reply"></textarea><button class="btn btn-navy" id="rs">${I.send}</button></div>` : ''}` : ''}`;
    const rs = document.getElementById('rs'); if (rs) rs.onclick = async () => { const t = document.getElementById('rt').value; rs.disabled = true; try { await api('reply', { id, text: t }); renderThread(id); } catch (e) { toast(e.message); rs.disabled = false; } };
  }

  // ---------- assign responsibility / transfer ----------
  async function openAssign(m) {
    let st; try { st = await api('structure'); } catch (e) { return toast(e.message); }
    let zoneView = m.zone;
    const s = sheet(`<h3>Assign responsibility</h3><div class="subt">${esc(m.name)} · ${esc(m.zone || '')}. The current holder is replaced automatically.</div><div id="asb"></div>`);
    const draw = () => {
      const units = st.units.filter(u => u.zone === zoneView);
      const btn = (kind, target, label, holder) => `<button class="arow" data-kind="${kind}" data-target="${esc(target)}"><b>${esc(label)}</b><small>${holder ? 'Now: ' + esc(holder) : 'Vacant'}</small></button>`;
      s.querySelector('#asb').innerHTML = `
        ${isAdmin() ? `<div class="ug" style="padding-left:0">Jamia level</div>${st.positions.map(p => btn('position', p.position, p.position, p.name)).join('')}
          <div class="ug" style="padding-left:0">Nazim Zone</div>${st.zones.filter(z => z.active).map(z => btn('zone', z.name, 'Nazim ' + z.name, z.nazim)).join('')}` : ''}
        <div class="ug" style="padding-left:0">Nazim Department / Hostel — ${esc(zoneView)}</div>
        ${isAdmin() ? `<div class="opts" style="margin-bottom:8px">${st.zones.filter(z => z.active).map(z => `<button class="opt ${z.name === zoneView ? 'on' : ''}" data-zv="${esc(z.name)}">${esc(z.name.replace(' Zone', ''))}</button>`).join('')}</div>` : ''}
        ${units.map(u => btn('unit', u.name, 'Nazim ' + u.name, u.nazim)).join('') || '<div class="hint">No units in this zone</div>'}`;
      s.querySelectorAll('[data-zv]').forEach(b => b.onclick = () => { zoneView = b.dataset.zv; draw(); });
      s.querySelectorAll('[data-kind]').forEach(b => b.onclick = async () => {
        const lbl = b.querySelector('b').textContent;
        if (!window.confirm('Make ' + m.name + ' ' + lbl + '?')) return;
        try { const j = await api('assignResp', { id: m.id, kind: b.dataset.kind, target: b.dataset.target }); s.remove(); toast(m.name + ' is now ' + j.label + (j.replaced ? ' (replaced ' + j.replaced + ')' : '')); renderTanzeem(); } catch (e) { toast(e.message); }
      });
    };
    draw();
  }
  function openTransfer(m) {
    const s = sheet(`<h3>Transfer to another block</h3><div class="subt">${esc(m.name)} keeps studying in ${esc(m.dept || 'his department')}, but will work in the block you choose.</div>
      <div class="opts">${realZones().map(z => `<button class="opt ${z === m.zone ? 'on' : ''}" data-tz="${esc(z)}">${esc(z)}</button>`).join('')}</div>`);
    s.querySelectorAll('[data-tz]').forEach(b => b.onclick = async () => {
      try { await api('transferMember', { id: m.id, zone: b.dataset.tz }); s.remove(); toast(m.name + ' transferred to ' + b.dataset.tz); renderTanzeem(); } catch (e) { toast(e.message); }
    });
  }

  // ---------- media ----------
  const MD = { tab: 'caps', capF: 'Ready' };
  // ---------- media: each job has its own screen ----------
  function mediaGuard() { if (!hasPerm('media')) { location.hash = '#/app'; return false; } return true; }
  async function renderIJT() {
    if (!mediaGuard()) return;
    shell('IJT Pakistan Posts', 'Their posts → our captions', '<div class="spinner"></div>', '#/app');
    try { MD.caps = await api('captions'); } catch (e) { MD.caps = { items: [], connected: false }; toast(e.message); }
    document.querySelector('.main').innerHTML = '<div id="mdb"></div>';
    drawCaptions();
  }
  async function renderCoverage() {
    if (!mediaGuard()) return;
    shell('Coverage Requests', 'Programs to photograph & post', '<div class="spinner"></div>', '#/app');
    try { Object.assign(MD, await api('media')); } catch (e) { toast(e.message); return; }
    document.querySelector('.main').innerHTML = '<div id="mdb"></div>';
    drawCoverage();
  }

  // ---------- Captions: IJT Pakistan posts → our captions ----------
  function copyTxt(t) {
    const done = () => toast('Caption copied');
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(done).catch(() => fallback());
    fallback();
    function fallback() { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed'); } ta.remove(); }
  }
  function drawCaptions() {
    const box = document.getElementById('mdb'), C = MD.caps || { items: [] };
    const seg = `<div class="seg">${[['caps', 'With our captions'], ['page', 'Scroll their page']].map(([k, l]) => `<button class="${(MD.ijtView || 'caps') === k ? 'on' : ''}" data-iv="${k}">${l}</button>`).join('')}</div>`;
    if (MD.ijtView === 'page') {
      box.innerHTML = seg + `<div class="live"><iframe src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent('https://www.facebook.com/JamiatPK')}&tabs=timeline&width=500&height=700&small_header=true&hide_cover=true" width="100%" height="700" style="border:none;overflow:hidden" scrolling="yes" loading="lazy"></iframe></div>
        <div class="subt" style="margin-top:8px">Like a post? Copy its link (••• → Copy link) and use “Paste a post” in the other tab to get our caption.</div>`;
      box.querySelectorAll('[data-iv]').forEach(b => b.onclick = () => { MD.ijtView = b.dataset.iv; drawCaptions(); });
      return;
    }
    const items = (C.items || []).filter(c => MD.capF === 'All' || c.status === MD.capF);
    const cnt = f => (C.items || []).filter(c => f === 'All' || c.status === f).length;
    box.innerHTML = seg + `
      ${isAdmin() && !C.connected ? `<button class="btn btn-call btn-block" id="capConn" style="margin-bottom:10px">${I.key} Connect caption writer</button>` : ''}
      ${!C.connected ? `<div class="notice">${isAdmin() ? 'Connect the caption writer once (Gemini key) to start.' : 'The caption writer is being connected. Captions will start appearing here soon.'}</div>` : ''}
      <div class="notice">Every morning at 8 AM, yesterday's posts from IJT Pakistan's Facebook page come in here with a ready caption in Jamiat UET Lahore's style. Need it sooner? Tap “New posts”.</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px"><button class="btn btn-call" id="capRef" style="min-width:0">${I.refresh} New posts</button><button class="btn btn-blue" id="capNew" style="min-width:0">${I.plus} Paste a post</button></div>
      <div class="chips">${['Ready', 'Posted', 'Skipped', 'All'].map(f => `<button class="chip ${MD.capF === f ? 'on' : ''}" data-cf="${f}">${f} ${cnt(f)}</button>`).join('')}</div>
      <div class="list">${items.length ? items.map(capCard).join('') : `<div class="empty">Nothing here yet.</div>`}</div>`;
    document.getElementById('capNew').onclick = openCapNew;
    box.querySelectorAll('[data-iv]').forEach(b => b.onclick = () => { MD.ijtView = b.dataset.iv; drawCaptions(); });
    document.getElementById('capRef').onclick = async () => { const b = document.getElementById('capRef'); b.disabled = true; b.textContent = 'Checking…'; try { const j = await api('captionRefresh'); toast(j.added ? j.added + ' new post' + (j.added > 1 ? 's' : '') + ' — captions ready' : 'No new posts right now'); MD.capF = 'Ready'; renderIJT(); } catch (e) { toast(e.message); b.disabled = false; b.textContent = 'New posts'; } };
    const cc = document.getElementById('capConn'); if (cc) cc.onclick = openCapConnect;
    box.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { MD.capF = b.dataset.cf; drawCaptions(); });
    box.querySelectorAll('.capta').forEach(t => { const fit = () => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }; fit(); t.oninput = () => { fit(); t.dataset.dirty = '1'; }; t.onblur = async () => { if (!t.dataset.dirty) return; delete t.dataset.dirty; const c = C.items.find(x => x.id === t.dataset.cap); c.caption = t.value; try { await api('captionUpdate', { id: c.id, caption: t.value }); toast('Saved'); } catch (e) { toast(e.message); } }; });
    const cur = id => { const c = C.items.find(x => x.id === id), t = box.querySelector(`.capta[data-cap="${id}"]`); return t ? t.value : c.caption; };
    box.querySelectorAll('[data-ccopy]').forEach(b => b.onclick = () => copyTxt(cur(b.dataset.ccopy)));
    box.querySelectorAll('[data-cpost]').forEach(b => b.onclick = () => openPostTo(C.items.find(x => x.id === b.dataset.cpost), cur(b.dataset.cpost)));
    box.querySelectorAll('[data-cregen]').forEach(b => b.onclick = () => openRegen(C.items.find(x => x.id === b.dataset.cregen)));
    box.querySelectorAll('[data-cdone]').forEach(b => b.onclick = () => openPosted(C.items.find(x => x.id === b.dataset.cdone)));
    box.querySelectorAll('[data-cskip]').forEach(b => b.onclick = async () => { const c = C.items.find(x => x.id === b.dataset.cskip); try { await api('captionUpdate', { id: c.id, status: c.status === 'Skipped' ? 'Ready' : 'Skipped' }); c.status = c.status === 'Skipped' ? 'Ready' : 'Skipped'; drawCaptions(); } catch (e) { toast(e.message); } });
  }
  function capCard(c) {
    const when = c.postedAt || c.addedAt;
    return `<div class="acard capcard">
      <div class="row1"><div class="who"><b>${esc(c.source || 'IJT Pakistan')}</b><span>${when ? esc(ago(when)) : ''}${c.link ? ` · <a href="${esc(c.link)}" target="_blank" rel="noopener">Original post</a>` : ''}${c.status === 'Posted' ? ' · Posted by ' + esc(c.postedBy) : ''}</span></div><span class="status ${c.status === 'Ready' ? 'st-new' : c.status === 'Posted' ? 'st-good' : 'st-closed'}">${esc(c.status)}</span></div>
      ${c.image ? `<img class="capimg" src="${esc(c.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
      ${c.text ? `<details class="capsrc"><summary>Original text</summary><div dir="auto">${esc(c.text).replace(/\n/g, '<br>')}</div></details>` : ''}
      ${c.note && !c.caption ? `<div class="errline">${esc(c.note)}</div>` : ''}
      <textarea class="input capta" data-cap="${esc(c.id)}" dir="auto">${esc(c.caption)}</textarea>
      <div class="actions">
        <button class="btn btn-call" data-ccopy="${esc(c.id)}">${I.copy} Copy</button>
        <button class="btn btn-sv" data-cpost="${esc(c.id)}">${I.send} Post</button>
        <button class="btn btn-wa" data-cregen="${esc(c.id)}">${I.refresh} Rewrite</button>
        ${c.status !== 'Posted' ? `<button class="btn btn-upd" data-cdone="${esc(c.id)}">${I.check} Mark as posted</button>` : ''}
        ${c.status !== 'Posted' ? `<button class="btn btn-rm" data-cskip="${esc(c.id)}">${c.status === 'Skipped' ? 'Bring back' : 'Skip'}</button>` : ''}
      </div></div>`;
  }
  function shrinkImage(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.82)); }; im.onerror = rej; im.src = r.result; }; r.onerror = rej; r.readAsDataURL(file); });
  }
  function openCapNew() {
    const s = sheet(`<h3>Write a caption</h3><div class="subt">Paste the post from IJT Pakistan, Lahore Jamiat or any Jamiat page. Urdu is fine — the caption comes out in English, in our style.</div>
      <div class="field"><label>From</label><select class="input" id="cs">${['IJT Pakistan', 'Lahore Jamiat', 'Other Jamiat page'].map(x => `<option>${x}</option>`).join('')}</select></div>
      <div class="field"><label>Post text</label><textarea class="input" id="ct" rows="6" dir="auto" placeholder="Paste the original caption here"></textarea></div>
      <div class="field"><label>Picture (optional, helps the caption)</label><input class="input" id="ci" type="file" accept="image/*"></div>
      <div class="field"><label>Post link (optional)</label><input class="input" id="cl" placeholder="https://www.facebook.com/JamiatPK/..."></div>
      <div class="field"><label>Anything to add? (optional)</label><input class="input" id="cn" placeholder="e.g. mention our foreign affairs work"></div>
      <button class="btn btn-blue btn-block" id="cgo">${I.send} Write caption</button>`);
    s.querySelector('#cgo').onclick = async () => {
      const b = s.querySelector('#cgo'); b.disabled = true; b.textContent = 'Writing…';
      try {
        const f = s.querySelector('#ci').files[0]; let img = '';
        if (f) img = await shrinkImage(f);
        await api('captionNew', { source: s.querySelector('#cs').value, text: s.querySelector('#ct').value, link: s.querySelector('#cl').value, note: s.querySelector('#cn').value, imageData: img, imageMime: 'image/jpeg' });
        s.remove(); toast('Caption ready'); MD.capF = 'Ready'; renderIJT();
      } catch (e) { toast(e.message); b.disabled = false; b.textContent = 'Write caption'; }
    };
  }
  function openCapConnect() {
    const C = MD.caps || {};
    const s = sheet(`<h3>Caption writer</h3><div class="subt">${C.connected ? 'Connected ✓ — paste a new key only if you want to change it.' : 'Paste the Gemini API key once. It is stored safely in the backend and never shown in the app or the sheet.'}</div>
      <div class="field"><label>Gemini API key</label><input class="input" id="gk" type="password" autocomplete="off" placeholder="${C.connected ? '•••••••• (connected)' : 'AIza…'}"></div>
      <div class="subt" style="margin-top:-6px"><a href="https://aistudio.google.com/api-keys?authuser=uetjamiatofficial@gmail.com" target="_blank" rel="noopener">Open AI Studio (uetjamiatofficial) → copy the key</a></div>
      <div class="field"><label>IJT Pakistan feed link(s) (RSS.app)</label><textarea class="input" id="gf" rows="2" placeholder="https://rss.app/feeds/....xml">${esc(C.feedList || '')}</textarea></div>
      <button class="btn btn-blue btn-block" id="ggo">${I.check} Save</button>`);
    s.querySelector('#ggo').onclick = async () => { const b = s.querySelector('#ggo'); b.disabled = true; b.textContent = 'Checking…'; try { const j = await api('captionConnect', { key: s.querySelector('#gk').value, feeds: s.querySelector('#gf').value }); s.remove(); toast(j.connected ? 'Caption writer connected' : 'Saved'); renderIJT(); } catch (e) { toast(e.message); b.disabled = false; b.textContent = 'Save'; } };
  }
  // Post to one of our pages: copy caption + open that account's posting screen
  const PLATS = [['fb', 'Facebook'], ['ig', 'Instagram'], ['li', 'LinkedIn'], ['x', 'X'], ['tt', 'TikTok'], ['yt', 'YouTube'], ['wa', 'WhatsApp Channel']];
  function postUrl(k, link, text) {
    if (k === 'fb' || k === 'ig') return 'https://business.facebook.com/latest/composer';
    if (k === 'li') { const m = link.match(/linkedin\.com\/company\/([^/?#]+)/); return m ? 'https://www.linkedin.com/company/' + m[1] + '/admin/page-posts/published/?share=true' : link; }
    if (k === 'x') return 'https://x.com/intent/post?text=' + encodeURIComponent(text.slice(0, 280));
    if (k === 'tt') return 'https://www.tiktok.com/tiktokstudio/upload';
    if (k === 'yt') return 'https://studio.youtube.com/';
    return link;
  }
  function openPostTo(c, text) {
    const pages = (MD.caps && MD.caps.pages) || [];
    let pg = pages[0], cap = text;
    const s = sheet(`<h3>Post to a page</h3><div class="subt">Pick the page, then tap where to post. The caption is copied and that account's posting screen opens — paste it and add the picture.</div>
      <div class="chips" id="ppg">${pages.map((p, i) => `<button class="chip ${i ? '' : 'on'}" data-pi="${i}">${esc(p.name)}</button>`).join('')}</div>
      <textarea class="input capta" id="ptx" dir="auto" style="min-height:150px"></textarea>
      <button class="btn btn-wa btn-block" id="pfit" style="margin:8px 0">${I.refresh} Rewrite for this page</button>
      <div class="actions" id="pbtns"></div>
      <div class="subt" style="margin-top:8px">Make sure you are logged in to that page's account in the app/browser. Facebook & Instagram open in Meta Business Suite — choose the page there.</div>`);
    const draw = () => {
      s.querySelector('#ptx').value = cap;
      s.querySelectorAll('[data-pi]').forEach(b => b.classList.toggle('on', pages[+b.dataset.pi] === pg));
      s.querySelector('#pbtns').innerHTML = PLATS.filter(([k]) => pg && pg[k]).map(([k, l]) => `<button class="btn btn-sv" data-pk="${k}">${I.ext} ${l}</button>`).join('') || '<div class="subt">No accounts saved for this page.</div>';
      s.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const t = s.querySelector('#ptx').value; copyTxt(t); toast('Caption copied — paste it in the post'); window.open(postUrl(b.dataset.pk, pg[b.dataset.pk], t), '_blank', 'noopener'); });
    };
    s.querySelectorAll('[data-pi]').forEach(b => b.onclick = () => { pg = pages[+b.dataset.pi]; cap = pg === pages[0] ? text : (c['cap_' + pg.name] || text); draw(); });
    s.querySelector('#pfit').onclick = async () => { const b = s.querySelector('#pfit'); b.disabled = true; b.textContent = 'Writing for ' + pg.name + '…'; try { const j = await api('captionUpdate', { id: c.id, regen: true, page: pg.name }); cap = c['cap_' + pg.name] = j.caption; draw(); toast('Caption written for ' + pg.name); } catch (e) { toast(e.message); } b.disabled = false; b.innerHTML = I.refresh + ' Rewrite for this page'; };
    draw();
  }
  function openRegen(c) {
    const s = sheet(`<h3>Rewrite caption</h3><div class="subt">Say what to change, or leave it empty for a fresh version.</div>
      <div class="field"><input class="input" id="rn" placeholder="e.g. shorter, mention Istanbul, add the speaker's name"></div>
      <button class="btn btn-blue btn-block" id="rgo">${I.refresh} Rewrite</button>`);
    s.querySelector('#rgo').onclick = async () => { const b = s.querySelector('#rgo'); b.disabled = true; b.textContent = 'Writing…'; try { const j = await api('captionUpdate', { id: c.id, regen: true, note: s.querySelector('#rn').value }); c.caption = j.caption; s.remove(); drawCaptions(); toast('New caption ready'); } catch (e) { toast(e.message); b.disabled = false; b.textContent = 'Rewrite'; } };
  }
  function openPosted(c) {
    const s = sheet(`<h3>Mark as posted</h3><div class="subt">Paste the link of our post (optional). It can also go on our website — that helps people find Jamiat UET Lahore on Google.</div>
      <div class="field"><label>Our post link</label><input class="input" id="pl" placeholder="https://www.linkedin.com/... or Instagram/Facebook link"></div>
      <label class="switch"><input type="checkbox" id="ps" checked> <span>Also show it on our website</span></label>
      <button class="btn btn-blue btn-block" id="pgo" style="margin-top:12px">${I.check} Done</button>`);
    s.querySelector('#pgo').onclick = async () => { const l = s.querySelector('#pl').value.trim(); try { await api('captionUpdate', { id: c.id, status: 'Posted', ourLink: l, toSite: !!l && s.querySelector('#ps').checked, caption: c.caption }); c.status = 'Posted'; s.remove(); drawCaptions(); toast(l && s.querySelector('#ps').checked ? 'Marked as posted and added to the website' : 'Marked as posted'); } catch (e) { toast(e.message); } };
  }
  // ---------- Website posts: page blocks → handles → their posts ----------
  const HANDLES = [['fb', 'Facebook', 'fb'], ['ig', 'Instagram', 'ig'], ['yt', 'YouTube', 'ext'], ['tt', 'TikTok', 'ext'], ['x', 'X', 'ext'], ['li', 'LinkedIn', 'ext'], ['wa', 'WhatsApp Channel', 'ext']];
  const handleOf = url => { const m = String(url || '').match(/(?:tiktok\.com\/@|x\.com\/|twitter\.com\/|instagram\.com\/|youtube\.com\/@)([^/?#]+)/i); return m ? m[1] : ''; };
  async function renderWebsite() {
    if (!mediaGuard()) return;
    shell('Website Posts', 'What shows on our public website', '<div class="spinner"></div>', '#/app');
    try { Object.assign(MD, await api('media')); } catch (e) { toast(e.message); return; }
    drawWebsite();
  }
  function drawWebsite() {
    const main = document.querySelector('.main'), pages = MD.pages || [], feed = MD.feed || [];
    const pg = pages.find(p => p.name === MD.wp);
    if (!pg) {
      main.innerHTML = `<div class="notice">Tap a page to see its accounts. Pick an account to see its posts and add the ones you want on the website. Shown posts appear in “Latest activities” on the website.</div>
        <div class="tiles">${pages.map(p => { const n = feed.filter(f => f.page === p.name && f.show).length; return `<button class="tile" data-wp="${esc(p.name)}" style="text-align:left"><div class="ic" style="background:#eef2ff;color:var(--blue)">${I.media}</div><div><b>${esc(p.name)}</b><small>${n} on the website · ${HANDLES.filter(([k]) => p[k]).length} accounts</small></div></button>`; }).join('')}</div>
        ${isAdmin() ? `<button class="btn btn-call btn-block" id="addPg" style="margin-top:12px">${I.plus} Add a page</button>` : ''}`;
      main.querySelectorAll('[data-wp]').forEach(b => b.onclick = () => { MD.wp = b.dataset.wp; MD.wh = ''; drawWebsite(); });
      const ap = document.getElementById('addPg'); if (ap) ap.onclick = () => openPageEdit(null);
      return;
    }
    const hs = HANDLES.filter(([k]) => pg[k]);
    if (!MD.wh || !pg[MD.wh]) MD.wh = hs.length ? hs[0][0] : '';
    const k = MD.wh, link = pg[k] || '', label = (HANDLES.find(h => h[0] === k) || [])[1] || '';
    const mine = feed.filter(f => f.page === pg.name && (!k || f.platform === label || (k === 'x' && /^X|Twitter/.test(f.platform)))).sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || ''));
    main.innerHTML = `<div class="toolbar"><button class="btn btn-sm btn-call" id="wBack" style="flex:none">‹ All pages</button><div class="greet" style="flex:1;margin:0;font-size:16px">${esc(pg.name)}</div><button class="btn btn-sm btn-call" id="wEdit" style="flex:none">${I.key} Links</button></div>
      <div class="chips">${hs.map(([hk, hl]) => `<button class="chip ${hk === k ? 'on' : ''}" data-wh="${hk}">${hl}</button>`).join('') || '<span class="subt">No accounts saved — tap “Links”.</span>'}</div>
      ${k ? `<div class="acard"><div class="row1"><div class="who"><b>${esc(label)}</b><span>${esc(handleOf(link) ? '@' + handleOf(link) : link)}</span></div><a class="btn btn-sm btn-call" href="${esc(link)}" target="_blank" rel="noopener">${I.ext} Open</a></div>
        <div class="field" style="margin:12px 0 0"><label>Add a post or reel from this account (paste its link)</label><div style="display:flex;gap:8px"><input class="input" id="wLink" placeholder="https://..."><button class="btn btn-blue" id="wAdd" style="flex:none">${I.plus} Add</button></div></div></div>
        <h3 class="h-sec">Latest from ${esc(label)}</h3><div id="wLive"><div class="spinner"></div></div>` : ''}
      <h3 class="h-sec">On the website from ${esc(pg.name)}${k ? ' · ' + esc(label) : ''}</h3>
      <div class="list">${mine.map(i => `<div class="acard"><div class="row1"><div class="who"><b>${esc(i.caption || i.platform + ' post')}</b><span>${esc(i.platform)}${i.tag ? ' · ' + esc(i.tag) : ''} · ${esc(i.addedBy)}</span></div>
        <label class="switch" style="margin:0" title="Show on website"><input type="checkbox" data-show="${esc(i.id)}" ${i.show ? 'checked' : ''}></label></div>
        <div class="actions"><button class="btn btn-call" data-prev="${esc(i.id)}">Preview</button><button class="btn btn-sv" data-fe="${esc(i.id)}">Edit</button><a class="btn btn-wa" href="${esc(i.url)}" target="_blank" rel="noopener">${I.ext} Open</a></div></div>`).join('') || `<div class="empty">${I.media}<div>Nothing from here on the website yet</div></div>`}</div>`;
    document.getElementById('wBack').onclick = () => { MD.wp = ''; drawWebsite(); };
    document.getElementById('wEdit').onclick = () => openPageEdit(pg);
    main.querySelectorAll('[data-wh]').forEach(b => b.onclick = () => { MD.wh = b.dataset.wh; drawWebsite(); });
    const wa = document.getElementById('wAdd'); if (wa) wa.onclick = () => addToSite(document.getElementById('wLink').value, '', pg.name);
    main.querySelectorAll('[data-fe]').forEach(b => b.onclick = () => openFeed(MD.feed.find(i => i.id === b.dataset.fe)));
    main.querySelectorAll('[data-prev]').forEach(b => b.onclick = () => { const it = MD.feed.find(i => i.id === b.dataset.prev); sheet(`<h3>Preview</h3><div class="feed one">${embedHtml(it)}</div>`); });
    main.querySelectorAll('[data-show]').forEach(c => c.onchange = async () => { const it = MD.feed.find(i => i.id === c.dataset.show); try { await api('saveMedia', { item: Object.assign({}, it, { show: c.checked }) }); it.show = c.checked; toast(c.checked ? 'Now on the website' : 'Hidden from the website'); } catch (e) { toast(e.message); c.checked = !c.checked; } });
    if (k) drawLive(pg, k, link);
  }
  // live view of an account: YouTube list with Add buttons; Facebook / TikTok / X timelines embedded; others open the profile
  async function drawLive(pg, k, link) {
    const box = document.getElementById('wLive'); if (!box) return;
    const added = url => (MD.feed || []).some(f => f.url === url);
    if (k === 'yt') {
      try { const j = await api('handlePosts', { url: link }); const items = j.items || [];
        box.innerHTML = items.length ? `<div class="list">${items.map(v => `<div class="acard ytrow"><img src="${esc(v.thumb)}" alt="" loading="lazy"><div class="who"><b>${esc(v.title)}</b><span>${esc(fmtDate(v.date))}</span></div>${added(v.url) ? '<span class="status st-good">Added</span>' : `<button class="btn btn-sm btn-blue" data-yadd="${esc(v.url)}" data-yt="${esc(v.title)}">${I.plus} Add</button>`}</div>`).join('')}</div>` : '<div class="subt">No videos found.</div>';
        box.querySelectorAll('[data-yadd]').forEach(b => b.onclick = () => addToSite(b.dataset.yadd, b.dataset.yt, pg.name));
      } catch (e) { box.innerHTML = `<div class="subt">${esc(e.message)}</div>`; }
      return;
    }
    const tip = '<div class="subt" style="margin-top:8px">Scroll the posts here, copy the link of one you like (••• → Copy link) and paste it above.</div>';
    if (k === 'fb') { box.innerHTML = `<div class="live"><iframe src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(link)}&tabs=timeline&width=500&height=640&small_header=true&hide_cover=true" width="100%" height="640" style="border:none;overflow:hidden" scrolling="yes" allowfullscreen loading="lazy"></iframe></div>${tip}`; return; }
    if (k === 'tt') { const h = handleOf(link); box.innerHTML = `<div class="live"><blockquote class="tiktok-embed" cite="https://www.tiktok.com/@${esc(h)}" data-unique-id="${esc(h)}" data-embed-type="creator" style="max-width:780px;min-width:288px"><section><a target="_blank" href="https://www.tiktok.com/@${esc(h)}">@${esc(h)}</a></section></blockquote></div>${tip}`; const sc = document.createElement('script'); sc.src = 'https://www.tiktok.com/embed.js'; sc.async = true; box.appendChild(sc); return; }
    if (k === 'x') { box.innerHTML = `<div class="live"><a class="twitter-timeline" data-height="640" href="${esc(link)}">Posts by @${esc(handleOf(link))}</a></div>${tip}`; const sc = document.createElement('script'); sc.src = 'https://platform.twitter.com/widgets.js'; sc.async = true; box.appendChild(sc); return; }
    box.innerHTML = `<div class="subt">${esc((HANDLES.find(h => h[0] === k) || [])[1])} doesn't allow showing its posts inside other apps. Tap “Open”, copy a post's link and paste it above.</div>`;
  }
  async function addToSite(url, caption, page) {
    url = String(url || '').trim(); if (!/^https?:\/\//.test(url)) return toast('Paste the full link of the post');
    try { await api('saveMedia', { item: { url, caption: caption || '', tag: '', page, show: true, order: 0 } }); toast('Added — now on the website'); Object.assign(MD, await api('media')); drawWebsite(); } catch (e) { toast(e.message); }
  }
  function openPageEdit(pg) {
    const isNew = !pg; pg = pg || { name: '', style: '' };
    const s = sheet(`<h3>${isNew ? 'New page' : esc(pg.name)}</h3><div class="subt">Links of this page's accounts. Leave empty if it has none.</div>
      <div class="field"><label>Page name</label><input class="input" id="pn" value="${esc(pg.name)}"></div>
      ${HANDLES.map(([k, l]) => `<div class="field"><label>${l}</label><input class="input" id="p_${k}" value="${esc(pg[k] || '')}" placeholder="https://"></div>`).join('')}
      <div class="field"><label>Caption style for this page (for the AI)</label><textarea class="input" id="pst">${esc(pg.style || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="psv">Save</button>`);
    s.querySelector('#psv').onclick = async () => { const d = { original: pg.name, name: s.querySelector('#pn').value, style: s.querySelector('#pst').value }; HANDLES.forEach(([k]) => d[k] = s.querySelector('#p_' + k).value.trim()); try { await api('savePostPage', { page: d }); s.remove(); toast('Saved'); MD.wp = d.name; Object.assign(MD, await api('media')); drawWebsite(); } catch (e) { toast(e.message); } };
  }
  function openFeed(it, prefill) {
    const isNew = !it; it = it || Object.assign({ url: '', caption: '', tag: '', page: MD.wp || '', show: true, order: 0 }, prefill || {});
    const s = sheet(`<h3>${isNew ? 'Add to website' : 'Edit post'}</h3><div class="subt">Instagram, Facebook, LinkedIn, YouTube, TikTok or X link.</div>
      <div class="field"><label>Link</label><input class="input" id="fu" value="${esc(it.url)}" placeholder="https://www.instagram.com/reel/..."></div>
      <div class="field"><label>Caption (optional)</label><input class="input" id="fc" value="${esc(it.caption)}"></div>
      <div class="two"><div class="field"><label>Event / tag</label><input class="input" id="ft" value="${esc(it.tag)}" placeholder="e.g. Nuqta-e-Aghaz"></div>
        <div class="field"><label>Order (1 = first)</label><input class="input" inputmode="numeric" id="fo" value="${esc(it.order || '')}"></div></div>
      <div class="field"><label>Page</label>${sel('fp', (MD.pages || []).map(p => p.name), it.page)}</div>
      <label class="switch"><input type="checkbox" id="fs" ${it.show ? 'checked' : ''}> <span>Show on website</span></label>
      <div id="fprev"></div>
      <div class="actions"><button class="btn btn-call" id="fpv">Preview</button><button class="btn btn-navy" id="fsave">Save</button></div>
      ${isNew ? '' : `<button class="btn btn-rm btn-block" style="margin-top:10px" id="fdel">${I.trash} Delete</button>`}`);
    const back = async () => { s.remove(); Object.assign(MD, await api('media')); if (location.hash.indexOf('/website') >= 0) drawWebsite(); else location.hash = '#/app/website'; };
    s.querySelector('#fpv').onclick = () => { s.querySelector('#fprev').innerHTML = `<div class="feed one" style="margin-bottom:12px">${embedHtml({ url: s.querySelector('#fu').value, caption: s.querySelector('#fc').value })}</div>`; };
    s.querySelector('#fsave').onclick = async () => { try { await api('saveMedia', { item: { id: it.id, url: s.querySelector('#fu').value, caption: s.querySelector('#fc').value, tag: s.querySelector('#ft').value, order: s.querySelector('#fo').value, page: s.querySelector('#fp').value, show: s.querySelector('#fs').checked } }); toast('Saved'); back(); } catch (e) { toast(e.message); } };
    const fd = s.querySelector('#fdel'); if (fd) fd.onclick = async () => { if (!window.confirm('Delete this post from the website list?')) return; try { await api('saveMedia', { item: { id: it.id, remove: true } }); back(); } catch (e) { toast(e.message); } };
  }

  // ---------- Upload a post: our picture / reel → choose pages → open each account ----------
  const UP = { local: {}, posts: [], pages: [], pick: [] };
  async function renderUpload() {
    if (!mediaGuard()) return;
    shell('Upload a Post', 'Picture or reel → our pages', '<div class="spinner"></div>', '#/app');
    try { const j = await api('posts'); UP.posts = j.posts || []; UP.pages = j.pages || []; } catch (e) { toast(e.message); }
    drawUpload();
  }
  function drawUpload() {
    const main = document.querySelector('.main');
    main.innerHTML = `<div class="acard">
        <div class="field"><label>Picture(s) or video / reel</label><input class="input" type="file" id="upf" accept="image/*,video/*" multiple></div>
        <div id="upPrev" class="upprev"></div>
        <div class="field"><label>Caption</label><textarea class="input capta" id="upc" dir="auto" placeholder="Write the caption"></textarea></div>
        <div class="field"><label>Which pages is this for?</label><div class="chips" id="upPg" style="flex-wrap:wrap">${UP.pages.map(p => `<button class="chip ${UP.pick.indexOf(p.name) >= 0 ? 'on' : ''}" data-up="${esc(p.name)}">${esc(p.name)}</button>`).join('')}</div></div>
        <button class="btn btn-blue btn-block" id="upGo">${I.send} Upload</button></div>
      <h3 class="h-sec">Recent uploads</h3>
      <div class="list" id="upList">${UP.posts.map(postCard).join('') || `<div class="empty">${I.media}<div>Nothing uploaded yet</div></div>`}</div>`;
    const f = document.getElementById('upf');
    f.onchange = () => { document.getElementById('upPrev').innerHTML = [...f.files].map(x => /^video/.test(x.type) ? `<video src="${URL.createObjectURL(x)}" muted playsinline></video>` : `<img src="${URL.createObjectURL(x)}" alt="">`).join(''); };
    main.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const n = b.dataset.up; UP.pick = UP.pick.indexOf(n) >= 0 ? UP.pick.filter(x => x !== n) : UP.pick.concat(n); b.classList.toggle('on'); });
    document.getElementById('upGo').onclick = async () => {
      const files = [...f.files], cap = document.getElementById('upc').value;
      if (!files.length) return toast('Add a picture or video');
      if (!UP.pick.length) return toast('Choose which pages this is for');
      const total = files.reduce((t, x) => t + x.size, 0);
      if (total > 35 * 1024 * 1024) return toast('Too large to upload (max 35 MB). Share it directly from your gallery.');
      const b = document.getElementById('upGo'); b.disabled = true; b.textContent = 'Uploading…';
      try {
        const data = await Promise.all(files.map(x => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res({ name: x.name, mime: x.type, data: r.result }); r.onerror = rej; r.readAsDataURL(x); })));
        const j = await api('uploadPost', { pages: UP.pick, caption: cap, files: data });
        UP.local[j.id] = files; UP.pick = [];
        const k = await api('posts'); UP.posts = k.posts || []; drawUpload(); toast('Uploaded — now post it on each account');
        const el = document.querySelector(`[data-post="${j.id}"]`); if (el) el.scrollIntoView({ behavior: 'smooth' });
      } catch (e) { toast(e.message); b.disabled = false; b.innerHTML = I.send + ' Upload'; }
    };
    bindPostCards(main);
  }
  function postCard(p) {
    const thumb = (p.files || [])[0];
    return `<div class="acard" data-post="${esc(p.id)}"><div class="row1"><div class="who"><b>${esc(p.type)} · ${esc(p.pages.join(', '))}</b><span>${esc(p.by)} · ${esc(ago(p.at))}</span></div></div>
      ${thumb ? `<div class="upfiles">${p.files.map(x => `<a class="btn btn-sm btn-call" href="https://drive.google.com/uc?export=download&id=${esc(x.id)}" target="_blank" rel="noopener">${I.download} ${esc(x.name.length > 22 ? x.name.slice(0, 20) + '…' : x.name)}</a>`).join('')}</div>` : ''}
      ${p.caption ? `<div class="inote" dir="auto" style="white-space:pre-wrap">${esc(p.caption)}</div>` : ''}
      ${p.pages.map(pn => { const pg = UP.pages.find(x => x.name === pn) || {}; return `<div class="pgblock"><b>${esc(pn)}</b><div class="actions">${PLATS.filter(([k]) => pg[k]).map(([k, l]) => { const key = pn + '|' + k, done = p.postedOn && p.postedOn[key]; return `<button class="btn ${done ? 'btn-wa' : 'btn-sv'}" data-pp="${esc(p.id)}|${esc(pn)}|${k}">${done ? I.check : I.ext} ${l}</button>`; }).join('') || '<span class="subt">No accounts saved for this page.</span>'}</div></div>`; }).join('')}
    </div>`;
  }
  function bindPostCards(root) {
    root.querySelectorAll('[data-pp]').forEach(b => b.onclick = async () => {
      const [id, pn, k] = b.dataset.pp.split('|'), p = UP.posts.find(x => x.id === id), pg = UP.pages.find(x => x.name === pn) || {};
      copyTxt(p.caption || '');
      const files = UP.local[id];
      if (files && navigator.canShare && navigator.canShare({ files })) {
        // phone: share sheet with the picture/video — choose the app of this account
        navigator.share({ files, text: p.caption || '' }).then(() => markPosted(p, pn, k)).catch(() => { });
      } else {
        window.open(postUrl(k, pg[k], p.caption || ''), '_blank', 'noopener');
        toast('Caption copied. Download the file above if you need it, then post.');
        markPosted(p, pn, k);
      }
    });
  }
  async function markPosted(p, pn, k) {
    try { const j = await api('postMark', { id: p.id, key: pn + '|' + k, done: true }); p.postedOn = j.postedOn; const el = document.querySelector(`[data-post="${p.id}"]`); if (el) { el.outerHTML = postCard(p); bindPostCards(document.querySelector('.main')); } } catch (e) { }
  }
  const CV_CLASS = { Requested: 'st-new', Assigned: 'st-contacted', Covered: 'st-contacted', Posted: 'st-good', Cancelled: 'st-closed' };
  function drawCoverage() {
    const box = document.getElementById('mdb');
    const list = (MD.coverage || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    box.innerHTML = `<div class="toolbar"><div class="greet" style="flex:1;margin:0;font-size:15px">${MD.canMedia ? 'Requests from zones' : 'Ask the media team to cover a program'}</div><button class="btn btn-blue btn-sm" id="addC">${I.plus} Request coverage</button></div>
      <div class="list">${list.map(c => `<div class="acard" data-cv="${esc(c.id)}" style="cursor:pointer"><div class="row1"><div class="who"><b>${esc(c.title)}</b><span>${esc(c.zone)}${c.date ? ' · ' + esc(fmtDate(c.date)) : ''}${c.place ? ' · ' + esc(c.place) : ''}</span></div><span class="status ${CV_CLASS[c.status] || 'st-closed'}">${esc(c.status)}</span></div>
        ${c.assignedTo ? `<div class="meta"><span>Assigned to: <i>${esc(c.assignedTo)}</i></span></div>` : ''}${c.details ? `<div class="inote">${esc(c.details)}</div>` : ''}</div>`).join('') || `<div class="empty">${I.megaphone}<div>No coverage requests yet</div></div>`}</div>`;
    document.getElementById('addC').onclick = () => openCover(null);
    box.querySelectorAll('[data-cv]').forEach(c => c.onclick = () => openCover(MD.coverage.find(x => x.id === c.dataset.cv)));
  }
  function openCover(c) {
    const isNew = !c; c = c || { title: '', date: '', place: '', details: '', status: 'Requested', assignedTo: '', link: '' };
    const s = sheet(`<h3>${isNew ? 'Request coverage' : esc(c.title)}</h3><div class="subt">${isNew ? 'Tell the media team about a program so they can photograph, film and post it.' : esc(c.zone) + ' · requested by ' + esc(c.requestedBy)}</div>
      <div class="field"><label>Program</label><input class="input" id="ct" value="${esc(c.title)}" placeholder="e.g. Study circle at Zubair Hall"></div>
      <div class="two"><div class="field"><label>Date</label><input class="input" type="date" id="cd" value="${esc(isoDay(c.date))}"></div><div class="field"><label>Place</label><input class="input" id="cp" value="${esc(c.place)}"></div></div>
      <div class="field"><label>Details</label><textarea class="input" id="cde" placeholder="Time, speaker, what to capture">${esc(c.details)}</textarea></div>
      ${MD.canMedia && !isNew ? `<div class="field"><label>Status</label>${sel('cs', MD.coverStatuses, c.status)}</div>
        <div class="field"><label>Assigned to</label><input class="input" id="ca" value="${esc(c.assignedTo)}"></div>
        <div class="field"><label>Post link (after posting)</label><input class="input" id="cl" value="${esc(c.link)}"></div>` : ''}
      <button class="btn btn-navy btn-block" id="csave">${isNew ? 'Send request' : 'Save'}</button>
      ${MD.canMedia && c.link ? `<button class="btn btn-call btn-block" style="margin-top:10px" id="cweb">${I.plus} Add this post to the website feed</button>` : ''}`);
    const v = id => { const el = s.querySelector('#' + id); return el ? el.value : undefined; };
    s.querySelector('#csave').onclick = async () => { try { await api('saveCoverage', { cover: { id: c.id, title: v('ct'), date: v('cd'), place: v('cp'), details: v('cde'), status: v('cs'), assignedTo: v('ca'), link: v('cl') } }); s.remove(); toast(isNew ? 'Request sent to the media team' : 'Saved'); renderCoverage(); } catch (e) { toast(e.message); } };
    const cw = s.querySelector('#cweb'); if (cw) cw.onclick = () => { s.remove(); openFeed(null, { url: c.link, caption: c.title, tag: c.zone }); };
  }

  // ---------- boot ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('OneSignalSDKWorker.js', { scope: './' }).catch(() => { });
  render();
  loadSite().then(() => { const r = route(); if (!r.startsWith('/app') && r !== '/login') render(); });
})();

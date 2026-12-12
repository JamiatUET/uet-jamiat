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
  const zoneOrder = () => realZones().concat(SPECIAL);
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
  const isLate = a => a.status === NEW && (Date.now() - new Date(a.timestamp).getTime()) > S.lateHours * 3600 * 1000;
  const stClass = s => ({ 'New': 'st-new', 'Contacted': 'st-contacted', 'Meeting done': 'st-good', 'Added to group': 'st-good' }[s] || 'st-closed');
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

  async function api(action, body = {}) {
    if (window.MOCK_API) return window.MOCK_API(action, Object.assign({ token: S.token }, body));
    if (!API) throw new Error('The app is not configured yet.');
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, token: S.token }, body)) });
    const j = await r.json();
    if (!j.ok && j.error === 'SESSION_EXPIRED') { logout(true); throw new Error('Your session has expired. Please sign in again.'); }
    if (!j.ok) throw new Error(j.error || 'Something went wrong. Please try again.');
    return j;
  }

  async function loadSite() {
    try {
      const j = await api('site');
      S.site = { config: j.config || {}, activities: j.activities || [], gallery: j.gallery || [] };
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
      return ({ home: renderHome, joining: renderJoining, dashboard: renderProgress, progress: renderProgress, accounts: renderAccounts, zones: renderStructure, structure: renderStructure, tanzeem: renderTanzeem, report: renderReports }[sub] || renderHome)();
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
    const links = [['#/about', 'About'], ['#/programs', 'Programs'], ['#/activities', 'Activities'], ['#/join', 'Join'], ['#/install', 'Get the App']];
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
      <div class="eyebrow">Activities</div>
      <h2 class="h2">Recent activities & events</h2>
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
    S.token = ''; S.user = null; localStorage.removeItem('uj_token'); localStorage.removeItem('uj_user');
    if (window.OneSignalDeferred) OneSignalDeferred.push(async O => { try { await O.logout(); } catch (e) { } });
    location.hash = '#/login';
  }

  // ---------- app shell ----------
  function shell(title, sub, body, back) {
    $app.innerHTML = `
    <div class="appbar">
      ${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${I.back}</a>` : '<img class="av" src="jamiat.png" alt="">'}
      <div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>
      <button class="icon-btn" id="menuBtn2" aria-label="Account">${I.key}</button>
      <button class="icon-btn" id="outBtn" aria-label="Sign out">${I.logout}</button>
    </div>
    <main class="main">${body}</main>`;
    document.getElementById('outBtn').onclick = () => { if (window.confirm('Sign out?')) logout(); };
    document.getElementById('menuBtn2').onclick = openAccountSheet;
  }
  async function fetchList() {
    const j = await api('list');
    S.items = j.items || []; S.statuses = j.statuses || []; S.lateHours = j.lateHours || 48;
  }
  const roleText = () => isAdmin() ? 'Nazim-e-Jamia' : 'Nazim — ' + (S.user.zone || '');

  async function renderHome() {
    const u = S.user || {};
    shell('Jamiat UET', u.name === roleText() ? roleText() : (u.name + ' · ' + roleText()), '<div class="spinner"></div>');
    try { if (hasPerm('requests')) await fetchList(); } catch (e) { toast(e.message); }
    const fresh = S.items.filter(a => a.status === NEW).length;
    const late = S.items.filter(isLate).length;
    const showPush = cfg().oneSignalAppId && !pushEnabled();
    document.querySelector('.main').innerHTML = `
      <div class="greet">Assalam-o-Alaikum, ${esc(u.name || '')}</div>
      <div class="greet-sub">${esc(roleText())}</div>
      ${showPush ? `<div class="notice">Turn on notifications to be alerted when someone applies. <button class="linkbtn" id="pushBtn">Enable notifications</button></div>` : ''}
      <div class="tiles">
        ${hasPerm('requests') ? `<a class="tile" href="#/app/joining"><div class="ic">${I.inbox}</div>${fresh ? `<span class="badge">${fresh}</span>` : ''}<div><b>Membership Requests</b><small>${late ? late + ' overdue · ' : ''}${S.items.length} total</small></div></a>` : ''}
        ${hasPerm('tanzeem') ? `<a class="tile" href="#/app/tanzeem"><div class="ic" style="background:#eaf6ef;color:var(--green)">${I.users}</div><div><b>Tanzeem</b><small>Karkunan · Rufaqa · Arkan</small></div></a>` : ''}
        <a class="tile" href="#/app/structure"><div class="ic" style="background:#fff5dc;color:var(--amber)">${I.sitemap}</div><div><b>Our Structure</b><small>Hierarchy & where we are</small></div></a>
        ${isAdmin() || S.user.role === 'zone' ? `<a class="tile" href="#/app/progress"><div class="ic" style="background:#fdeef0;color:var(--red)">${I.chart}</div><div><b>Progress</b><small>${isAdmin() ? 'Zone by zone' : 'Your zone'}</small></div></a>` : ''}
        ${hasPerm('reports') && (isAdmin() || S.user.role === 'zone') ? `<a class="tile" href="#/app/report"><div class="ic" style="background:#e7f6fd;color:var(--blue)">${I.file}</div><div><b>Monthly Report</b><small>Jaiza-e-Karkardagi</small></div></a>` : ''}
        ${canManageUsers() ? `<a class="tile" href="#/app/accounts"><div class="ic" style="background:#e7f6fd;color:var(--ink-3)">${I.key}</div><div><b>Accounts</b><small>${isAdmin() ? 'Users, roles & access' : 'Your zone team'}</small></div></a>` : ''}
        <div class="tile soon"><div class="ic" style="background:#eef1f6;color:var(--muted)">${I.wallet}</div><span class="badge soon">Soon</span><div><b>Finance</b><small>Bait-ul-Maal</small></div></div>
        <div class="tile soon"><div class="ic" style="background:#f2edfb;color:#5b3fb0">${I.media}</div><span class="badge soon">Soon</span><div><b>Media</b><small>Posts & pages</small></div></div>
      </div>`;
    const pb = document.getElementById('pushBtn'); if (pb) pb.onclick = askPush;
  }

  // ---------- requests list ----------
  async function renderJoining() {
    shell('Membership Requests', isAdmin() ? 'All zones' : S.user.zone, '<div class="spinner"></div>', '#/app');
    try { await Promise.all([fetchList(), loadMeta()]); } catch (e) { toast(e.message); }
    drawJoining();
  }
  const FILTERS = [['all', 'All'], ['new', 'New'], ['late', 'Overdue'], ['Contacted', 'Contacted'], ['Meeting done', 'Meeting done'], ['Added to group', 'Added to group'], ['No response', 'No response'], ['Not interested', 'Not interested'], ['Wrong number', 'Wrong number']];
  function applyFilters(list) {
    return list.filter(a => {
      if (!inSection(a)) return false;
      if (S.section === 'zones' && S.zoneFilter !== 'all' && a.zone !== S.zoneFilter) return false;
      if (S.filter === 'new' && a.status !== NEW) return false;
      if (S.filter === 'late' && !isLate(a)) return false;
      if (!['all', 'new', 'late'].includes(S.filter) && a.status !== S.filter) return false;
      if (S.q) { const q = S.q.toLowerCase(); if (![a.name, a.phone, a.reg, a.dept].join(' ').toLowerCase().includes(q)) return false; }
      return true;
    });
  }
  function count(key) {
    const base = S.items.filter(a => inSection(a) && (S.section !== 'zones' || S.zoneFilter === 'all' || a.zone === S.zoneFilter));
    if (key === 'all') return base.length;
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
      ${isAdmin() ? `<div class="seg">${[['zones', 'Zones'], ['girls', 'Girls'], ['others', 'Others']].map(([k, l]) => `<button class="${S.section === k ? 'on' : ''}" data-sec="${k}">${l}<span>${cnt(k)}</span></button>`).join('')}</div>
      ${S.section === 'girls' ? '<div class="notice">Visible only to Nazim-e-Jamia. Detected from a Gender answer, or from the first name when the form has none — please verify, and move any mistakes to the right zone.</div>' : ''}
      ${S.section === 'others' ? '<div class="notice">Applicants from other campuses, or whose department could not be identified from the registration number. Move them to a zone or remove them.</div>' : ''}` : ''}
      ${isAdmin() && S.section === 'zones' && zones.length > 1 ? `<div class="chips">${['all', ...zones].map(z => `<button class="chip ${S.zoneFilter === z ? 'on' : ''}" data-z="${esc(z)}">${z === 'all' ? 'All zones' : esc(z)}</button>`).join('')}</div>` : ''}
      <div class="chips">${FILTERS.map(([k, l]) => { const n = count(k); return (n || ['all', 'new', 'late'].includes(k)) ? `<button class="chip ${S.filter === k ? 'on' : ''}" data-f="${esc(k)}">${l}<span class="n">${n}</span></button>` : ''; }).join('')}</div>
      <div class="list">${list.length ? list.map(card).join('') : `<div class="empty">${I.inbox}<div>No requests match this filter</div></div>`}</div>`;
    main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.filter = b.dataset.f; drawJoining(); });
    main.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { S.zoneFilter = b.dataset.z; drawJoining(); });
    main.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { S.section = b.dataset.sec; S.filter = 'all'; drawJoining(); });
    bindCards(main);
    const q = document.getElementById('q');
    q.oninput = () => { S.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; drawJoining(); const n = document.getElementById('q'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
    document.getElementById('rf').onclick = renderJoining;
  }
  function sectionOf(a) { return a.zone === 'Girls' ? 'girls' : a.zone === 'Others' ? 'others' : 'zones'; }
  function inSection(a) { return !isAdmin() || sectionOf(a) === S.section; }
  function bindCards(root) {
    root.querySelectorAll('[data-upd]').forEach(b => b.onclick = () => openUpdate(b.dataset.upd));
    root.querySelectorAll('[data-move]').forEach(b => b.onclick = () => openMove(b.dataset.move));
    root.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => removeReq(b.dataset.rm));
    root.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { if (!e.target.closest('a,button')) openUpdate(b.dataset.open); });
  }
  function card(a) {
    const late = isLate(a);
    const pill = late ? `<span class="status st-late">Overdue · ${esc(ago(a.timestamp))}</span>` : `<span class="status ${stClass(a.status)}">${esc(a.status)}</span>`;
    return `<div class="acard ${late ? 'late' : ''}" data-open="${esc(a.id)}">
      <div class="row1"><div class="avatar">${esc(initials(a.name))}</div>
        <div class="who"><b>${esc(a.name || 'Name not provided')}</b><span>${esc(a.dept || a.code || 'Department unknown')}${isAdmin() ? ' · ' + esc(a.zone) : ''}</span></div>${pill}</div>
      <div class="meta"><span>Reg. no: <i>${esc(a.reg || '—')}</i></span><span>Applied: <i>${esc(ago(a.timestamp))}</i></span>${a.updatedBy ? `<span>Updated by: <i>${esc(a.updatedBy)}</i></span>` : ''}${a.assignedTo ? `<span>Assigned to: <i>${esc(a.assignedTo)}</i></span>` : ''}</div>
      ${a.note ? `<div class="inote">${esc(a.note)}</div>` : ''}
      <div class="actions">
        ${a.phone ? `<a class="btn btn-call" href="tel:${esc(a.phone)}">${I.phone} Call</a><a class="btn btn-wa" href="${waLink(a.phone)}" target="_blank" rel="noopener">${I.wa} WhatsApp</a>` : ''}
        <button class="btn btn-upd" data-upd="${esc(a.id)}">${I.check} Update</button>
      </div>
      ${isAdmin() && sectionOf(a) !== 'zones' ? `<div class="actions"><button class="btn btn-move" data-move="${esc(a.id)}">${I.sitemap} Move to zone</button><button class="btn btn-rm" data-rm="${esc(a.id)}">${I.trash} Remove</button></div>` : ''}</div>`;
  }

  // ---------- sheets ----------
  function sheet(html) {
    const s = document.createElement('div'); s.className = 'scrim';
    s.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
    s.onclick = e => { if (e.target === s) s.remove(); };
    document.body.appendChild(s); return s;
  }
  function openUpdate(id) {
    const a = S.items.find(x => x.id === id); if (!a) return;
    let chosen = a.status;
    const fd = a.formData || {};
    const extra = Object.keys(fd).map(k => `<dt>${esc(k)}</dt><dd>${esc(fd[k])}</dd>`).join('');
    const s = sheet(`
      <h3>${esc(a.name || 'Applicant')}</h3>
      <div class="subt">${esc(a.dept || a.code || '')} · ${esc(a.reg || '')} · ${esc(a.phone || '')}</div>
      ${extra ? `<details style="margin-bottom:12px"><summary style="cursor:pointer;color:var(--blue);font-weight:600;font-size:14px;margin-bottom:8px">View full form response</summary><dl class="kv">${extra}</dl></details>` : ''}
      <div class="field"><label>Status</label><div class="opts">${S.statuses.map(st => `<button class="opt ${st === chosen ? 'on' : ''}" data-st="${esc(st)}">${esc(st)}</button>`).join('')}</div></div>
      ${isAdmin() ? `<div class="field"><label>Zone</label><select class="input" id="uz">${zoneOrder().map(z => `<option ${z === a.zone ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>Assigned to</label><input class="input" id="ua" value="${esc(a.assignedTo || '')}" placeholder="e.g. Ali Zain"></div>
      <div class="field"><label>Notes</label><textarea class="input" id="un" placeholder="What was discussed?">${esc(a.note || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="us">Save</button>
      ${hasPerm('tanzeem') ? `<button class="btn btn-block" style="background:var(--green-soft);color:var(--green);margin-top:10px" id="toTz">${I.users} Add to Tanzeem as Karkun</button>` : ''}`);
    const toTz = s.querySelector('#toTz'); if (toTz) toTz.onclick = async () => {
      toTz.disabled = true;
      try { await api('fromApplication', { id }); toast('Added to Tanzeem as Karkun'); toTz.textContent = 'Added to Tanzeem'; } catch (e) { toast(e.message); toTz.disabled = false; }
    };
    s.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { chosen = b.dataset.st; s.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelector('#us').onclick = async () => {
      const btn = s.querySelector('#us'); btn.disabled = true; btn.textContent = 'Saving…';
      const body = { id, status: chosen, note: s.querySelector('#un').value, assignedTo: s.querySelector('#ua').value };
      const uz = s.querySelector('#uz'); if (uz) body.zone = uz.value;
      try {
        await api('update', body);
        Object.assign(a, { status: chosen, note: body.note, assignedTo: body.assignedTo, updatedBy: S.user.name, zone: body.zone || a.zone });
        s.remove(); toast('Saved');
        if (/^\/app\/(dashboard|progress)/.test(route())) renderProgress(); else drawJoining();
      } catch (e) { toast(e.message); btn.disabled = false; btn.textContent = 'Save'; }
    };
  }
  function openAccountSheet() {
    const s = sheet(`<h3>Account</h3><div class="subt">Signed in as ${esc(S.user.username)}</div>
      ${cfg().oneSignalAppId ? `<button class="btn btn-block" style="background:var(--blue-soft);color:var(--ink-1);margin-bottom:14px" id="pn">${I.bell} Enable notifications</button>` : ''}
      <div class="field"><label>Current password</label><input class="input" type="password" id="po" autocomplete="current-password"></div>
      <div class="field"><label>New password (at least 6 characters)</label><input class="input" type="password" id="pw" autocomplete="new-password"></div>
      <button class="btn btn-navy btn-block" id="ps">Change password</button>`);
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
      <div class="opts">${zoneOrder().filter(z => z !== a.zone).map(z => `<button class="opt" data-to="${esc(z)}">${esc(z)}</button>`).join('')}</div>`);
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
    const groups = {};
    USERS.forEach(u => { const g = u.role === 'admin' ? 'Nazim-e-Jamia' : u.zone; (groups[g] = groups[g] || []).push(u); });
    const order = ['Nazim-e-Jamia'].concat((S.meta && S.meta.allZones) || realZones());
    Object.keys(groups).forEach(g => { if (order.indexOf(g) < 0) order.push(g); });
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar"><div class="greet" style="flex:1;margin:0">${USERS.length} account${USERS.length === 1 ? '' : 's'}</div>
        <button class="btn btn-blue" id="newUser">${I.plus} New account</button></div>
      ${!isAdmin() ? `<div class="notice">You can create and manage member accounts for ${esc(S.user.zone)}.</div>` : ''}
      ${order.filter(g => groups[g]).map(g => `<h3 class="h-sec">${esc(g)}</h3><div class="list">${groups[g].map(userCard).join('')}</div>`).join('')}`;
    document.getElementById('newUser').onclick = () => openUser(null);
    main.querySelectorAll('[data-user]').forEach(b => b.onclick = () => openUser(USERS.find(u => u.username === b.dataset.user)));
  }
  function userCard(u) {
    const role = u.role === 'admin' ? 'Nazim-e-Jamia' : u.role === 'zone' ? 'Nazim Zone' : 'Member';
    const scope = u.role === 'admin' ? 'Full access' : (u.perms || []).map(p => PERM_LABELS[p] || p).join(', ') + (u.depts && u.depts.length ? ' · Only: ' + u.depts.join(', ') : '');
    return `<div class="acard" ${u.canEdit ? `data-user="${esc(u.username)}" style="cursor:pointer"` : ''}>
      <div class="row1"><div class="avatar">${esc(initials(u.name || u.username))}</div>
        <div class="who"><b>${esc(u.name || u.username)}</b><span>@${esc(u.username)}${u.email ? ' · ' + esc(u.email) : ''}</span></div>
        <span class="status ${u.active ? 'st-good' : 'st-late'}">${u.active ? role : 'Paused'}</span></div>
      <div class="meta"><span>${esc(scope)}</span>${u.pendingPassword ? '<span><i>First-time password not yet used</i></span>' : ''}</div></div>`;
  }
  function openUser(u) {
    const isNew = !u; u = u || { role: isAdmin() ? 'zone' : 'member', zone: isAdmin() ? realZones()[0] : S.user.zone, perms: ['requests'], depts: [], active: true };
    const self = !isNew && u.username === S.user.username;
    const zones = (S.meta && S.meta.allZones) || realZones();
    const permsAvail = isAdmin() ? Object.keys(PERM_LABELS) : (S.user.perms || ['requests']);
    const depts = () => ((S.meta && S.meta.units) || []).filter(d => d.zone === (s.querySelector('#fz') ? s.querySelector('#fz').value : u.zone));
    const s = sheet(`<h3>${isNew ? 'New account' : 'Edit account'}</h3><div class="subt">${isNew ? 'Create a login for a team member.' : '@' + esc(u.username)}</div>
      <div class="field"><label>Full name</label><input class="input" id="fn" value="${esc(u.name || '')}"></div>
      <div class="field"><label>Username (used to sign in)</label><input class="input" id="fu" autocapitalize="none" value="${esc(u.username || '')}"></div>
      <div class="field"><label>Email (for password reset)</label><input class="input" id="fe" type="email" autocapitalize="none" value="${esc(u.email || '')}" placeholder="name@gmail.com"></div>
      ${isAdmin() && !self ? `<div class="field"><label>Role</label><select class="input" id="fr">${['admin', 'zone', 'member'].map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${ROLE_LABELS[r]}</option>`).join('')}</select></div>` : ''}
      <div id="scopeBox">
        ${isAdmin() ? `<div class="field"><label>Zone</label><select class="input" id="fz">${zones.map(z => `<option ${u.zone === z ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>` : ''}
        <div class="field"><label>Access</label><div class="opts" id="fp">${permsAvail.map(p => `<button class="opt ${u.perms.indexOf(p) >= 0 ? 'on' : ''}" data-p="${p}">${PERM_LABELS[p]}</button>`).join('')}</div></div>
        <div class="field"><label>Limit to departments / hostels (optional — leave empty for the whole zone)</label><div class="chips" id="fd" style="flex-wrap:wrap"></div></div>
      </div>
      ${isNew ? `<div class="field"><label>Password (leave empty to generate one)</label><input class="input" id="fpw" type="text" autocapitalize="none"></div>
        <label style="display:flex;gap:8px;align-items:center;font-size:14px;margin-bottom:14px"><input type="checkbox" id="fmail"> Email the login details to this person</label>` : ''}
      <button class="btn btn-navy btn-block" id="fs">${isNew ? 'Create account' : 'Save changes'}</button>
      ${!isNew && !self ? `<div class="actions" style="margin-top:10px">
        <button class="btn btn-call" id="frp">${I.key} Reset password</button>
        <button class="btn ${u.active ? 'btn-rm' : 'btn-wa'}" id="fa">${u.active ? I.pause + ' Pause' : I.play + ' Activate'}</button>
        ${isAdmin() ? `<button class="btn btn-rm" id="fdel">${I.trash} Delete</button>` : ''}</div>` : ''}`);
    let pick = (u.depts || []).slice();
    const drawDepts = () => { const box = s.querySelector('#fd'); const list = depts(); box.innerHTML = list.length ? list.map(d => `<button class="chip ${pick.indexOf(d.name) >= 0 ? 'on' : ''}" data-d="${esc(d.name)}">${esc(d.name)}</button>`).join('') : '<span style="color:var(--muted);font-size:13px">No units in this zone</span>'; box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const c = b.dataset.d; pick = pick.indexOf(c) >= 0 ? pick.filter(x => x !== c) : pick.concat(c); drawDepts(); }); };
    drawDepts();
    const fz = s.querySelector('#fz'); if (fz) fz.onchange = () => { pick = []; drawDepts(); };
    const fr = s.querySelector('#fr'); const syncRole = () => { s.querySelector('#scopeBox').style.display = fr && fr.value === 'admin' ? 'none' : ''; }; if (fr) { fr.onchange = syncRole; syncRole(); }
    s.querySelectorAll('[data-p]').forEach(b => b.onclick = () => b.classList.toggle('on'));
    s.querySelector('#fs').onclick = async () => {
      const btn = s.querySelector('#fs'); btn.disabled = true;
      const data = { original: isNew ? '' : u.username, name: s.querySelector('#fn').value, username: s.querySelector('#fu').value, email: s.querySelector('#fe').value,
        role: fr ? fr.value : u.role, zone: fz ? fz.value : u.zone, perms: [...s.querySelectorAll('[data-p].on')].map(b => b.dataset.p), depts: pick };
      if (isNew) { data.password = s.querySelector('#fpw').value; data.sendEmail = s.querySelector('#fmail').checked; }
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
      <div class="zh" ${isAdmin() ? `data-zedit="${esc(z.name)}"` : ''}><b>${esc(z.name)}</b><small>${z.nazim ? 'Nazim: ' + esc(z.nazim) : 'Nazim not set'}</small></div>
      <div class="zcov"><span>${s.nazm}/${s.us.length} units</span><div class="progress"><i style="width:${pct(s.nazm, s.us.length)}%"></i></div></div>
      <div class="zlv">${LEVELS.slice().reverse().map(l => `<span class="${LEVEL_CLASS[l]}" title="${LEVEL_PLURAL[l]}">${l[0] === 'R' && l === 'Rukn' ? 'A' : l[0]} ${s.lv[l]}</span>`).join('')}</div>
      ${groups.map(([l, list]) => `${groups.length > 1 ? `<div class="ug">${l}</div>` : ''}${list.map(unitRow).join('')}`).join('')}
      ${isAdmin() ? `<button class="uadd" data-uadd="${esc(z.name)}">${I.plus} Add unit</button>` : ''}
    </div>`;
  }
  function chartHtml(jamia, shoba, zones) {
    const campuses = ['Main', 'KSK'].map(c => [c, zones.filter(z => (z.campus || 'Main') === c)]).filter(c => c[1].length);
    return `<div class="org-scroll"><ul class="tree"><li>
      <div class="onode root"><img src="jamiat.png" alt=""><b>Jamiat UET</b>${jamia.map(posLine).join('')}</div>
      <ul>
        <li><div class="onode mid">Shoba-jaat</div><ul><li><div class="onode shoba">${shoba.map(p => `<div class="srow" data-pos="${esc(p.position)}"><b>${esc(p.position)}</b><small>${esc(p.name || 'Not assigned')}</small></div>`).join('')}${isAdmin() ? `<button class="uadd" id="addPos2">${I.plus} Add shoba</button>` : ''}</div></li></ul></li>
        ${campuses.map(([c, zs]) => `<li><div class="onode mid">${c === 'KSK' ? 'KSK (New) Campus' : 'Main Campus'}</div><ul>${zs.map(z => `<li>${zoneBox(z)}</li>`).join('')}</ul></li>`).join('')}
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
  function drawTanzeem() {
    const all = TZ.members;
    const act = all.filter(m => m.status === 'Active');
    const zones = [...new Set(all.map(m => m.zone).filter(Boolean))];
    const list = all.filter(m => {
      if (TZ.status !== 'all' && m.status !== TZ.status) return false;
      if (TZ.level !== 'all' && m.level !== TZ.level) return false;
      if (TZ.zone !== 'all' && m.zone !== TZ.zone) return false;
      if (TZ.flag === 'stale' && !stale(m)) return false;
      if (TZ.q && ![m.name, m.phone, m.reg, m.dept, m.hostel, m.resp].join(' ').toLowerCase().includes(TZ.q.toLowerCase())) return false;
      return true;
    }).sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level) || a.name.localeCompare(b.name));
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="kpis">${LEVELS.slice().reverse().map(l => `<button class="kpi lvk ${TZ.level === l ? 'sel' : ''}" data-lv="${l}"><b>${act.filter(m => m.level === l).length}</b><span>${LEVEL_PLURAL[l]}</span></button>`).join('')}</div>
      <div class="toolbar">
        <div class="search">${I.search}<input class="input" id="tq" placeholder="Search name, phone, department" value="${esc(TZ.q)}"></div>
        <button class="btn btn-blue" id="addM">${I.plus} Add</button>
      </div>
      <div class="chips">
        <button class="chip ${TZ.level === 'all' && !TZ.flag ? 'on' : ''}" data-lv="all">Everyone</button>
        <button class="chip ${TZ.flag === 'stale' ? 'on' : ''}" data-flag="stale">No contact in 30 days<span class="n">${act.filter(stale).length}</span></button>
        ${['Active', 'Inactive', 'Graduated', 'Left', 'all'].map(st => `<button class="chip ${TZ.status === st ? 'on' : ''}" data-st="${st}">${st === 'all' ? 'Any status' : st}</button>`).join('')}
      </div>
      ${isAdmin() && zones.length > 1 ? `<div class="chips">${['all', ...zones].map(z => `<button class="chip ${TZ.zone === z ? 'on' : ''}" data-z="${esc(z)}">${z === 'all' ? 'All zones' : esc(z)}</button>`).join('')}</div>` : ''}
      ${isAdmin() ? `<div class="toolbar" style="margin-top:-4px"><button class="linkbtn" id="nis">${I.book} Syllabus (Nisaab) — ${TZ.nisaab.length ? TZ.nisaab.length + ' books' : 'not added yet'}</button></div>` : ''}
      <div class="list">${list.length ? list.map(memberCard).join('') : `<div class="empty">${I.users}<div>${all.length ? 'No one matches this filter' : 'No members added yet. Tap “Add” to add Karkunan, Rufaqa, Umeedwaran and Arkan — or add a membership request to Tanzeem from its Update screen.'}</div></div>`}</div>`;
    main.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { TZ.level = TZ.level === b.dataset.lv ? 'all' : b.dataset.lv; TZ.flag = ''; drawTanzeem(); });
    main.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { TZ.status = b.dataset.st; drawTanzeem(); });
    main.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { TZ.zone = b.dataset.z; drawTanzeem(); });
    main.querySelectorAll('[data-flag]').forEach(b => b.onclick = () => { TZ.flag = TZ.flag ? '' : b.dataset.flag; drawTanzeem(); });
    main.querySelectorAll('[data-mem]').forEach(b => b.onclick = e => { if (!e.target.closest('a')) openMember(TZ.members.find(m => m.id === b.dataset.mem)); });
    document.getElementById('addM').onclick = () => openMember(null);
    const nis = document.getElementById('nis'); if (nis) nis.onclick = openNisaab;
    const q = document.getElementById('tq');
    q.oninput = () => { TZ.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; drawTanzeem(); const n = document.getElementById('tq'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
  }
  function memberCard(m) {
    const bp = bookProgress(m), st = stale(m);
    return `<div class="acard mcard ${st ? 'late' : ''}" data-mem="${esc(m.id)}">
      <div class="row1"><div class="avatar ${LEVEL_CLASS[m.level]}">${esc(initials(m.name))}</div>
        <div class="who"><b>${esc(m.name)}</b><span>${esc([m.dept, m.hostel].filter(Boolean).join(' · ') || m.zone || '')}</span></div>
        <span class="status lvpill ${LEVEL_CLASS[m.level]}">${esc(m.level)}</span></div>
      <div class="meta">
        ${m.since ? `<span>${esc(m.level)} ${since(m.since) === 'today' ? 'since <i>today</i>' : 'for <i>' + esc(since(m.since)) + '</i>'}</span>` : ''}
        <span>Last contact: <i class="${st ? 'redtxt' : ''}">${m.lastContact ? (since(m.lastContact) === 'today' ? 'today' : esc(since(m.lastContact)) + ' ago') : 'not recorded'}</i></span>
        ${m.status !== 'Active' ? `<span><i>${esc(m.status)}</i></span>` : ''}
        ${m.resp ? `<span>Responsibility: <i>${esc(m.resp)}</i></span>` : ''}
      </div>
      ${bp ? `<div class="bp"><span>Syllabus for ${esc(bp.next)}: ${bp.done}/${bp.total}</span><div class="progress"><i style="width:${pct(bp.done, bp.total)}%"></i></div></div>` : ''}
      ${m.nextStep ? `<div class="inote">Next: ${esc(m.nextStep)}${m.nextDate ? ' · by ' + esc(fmtDate(m.nextDate)) : ''}</div>` : ''}
      ${m.phone ? `<div class="actions"><a class="btn btn-call" href="tel:${esc(m.phone)}">${I.phone} Call</a><a class="btn btn-wa" href="${waLink(m.phone)}" target="_blank" rel="noopener">${I.wa} WhatsApp</a></div>` : ''}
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
      <div class="field"><label>Full name</label><input class="input" id="mn" value="${esc(m.name)}"></div>
      <div class="two"><div class="field"><label>Phone</label><input class="input" id="mp" inputmode="tel" value="${esc(m.phone)}"></div>
        <div class="field"><label>Registration no.</label><input class="input" id="mr" value="${esc(m.reg)}" placeholder="2025-CS-12"></div></div>
      <div class="two"><div class="field"><label>Level</label>${sel('ml', LEVELS, m.level)}</div>
        <div class="field"><label>Level since</label><input class="input" type="date" id="ms" value="${esc(isoDay(m.since))}"></div></div>
      ${!isNew && nextLevel(m.level) ? `<button class="linkbtn" id="promote" style="margin:-6px 0 12px">${I.star} Promote to ${nextLevel(m.level)} today</button>` : ''}
      <div class="field"><label>Department</label><select class="input" id="md"><option value="">—</option>${grp(depts)}</select></div>
      <div class="field"><label>Hostel (if a hostelite)</label><select class="input" id="mh"><option value="">Day scholar / not in hostel</option>${grp(hostels)}</select></div>
      <div class="field"><label>Responsibility (any)</label><input class="input" id="mresp" value="${esc(m.resp)}" placeholder="e.g. Nazim CS Dept, Finance"></div>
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
      const data = { id: m.id || '', name: v('mn'), phone: v('mp'), reg: v('mr'), level: v('ml'), since: v('ms'), dept: v('md'), hostel: v('mh'), resp: v('mresp'), status: v('mst'), books, nextStep: v('mns'), nextDate: v('mnd'), remarks: v('mrm') };
      try { await api('saveMember', { member: data }); s.remove(); toast(isNew ? 'Member added' : 'Saved'); renderTanzeem(); } catch (e) { toast(e.message); b.disabled = false; }
    };
    s.querySelectorAll('[data-log]').forEach(b => b.onclick = async () => {
      const type = b.dataset.log;
      let detail = '';
      if (type === 'remark') { detail = window.prompt('Remark for ' + m.name); if (!detail) return; }
      else { detail = window.prompt(type === 'contact' ? 'What was discussed? (optional)' : 'Meeting note (optional)', '') || ''; }
      try { await api('logMember', { id: m.id, type, detail }); toast('Saved'); m.lastContact = type !== 'remark' ? new Date().toISOString() : m.lastContact; if (type === 'remark') { m.remarks = detail; s.querySelector('#mrm').value = detail; } loadHist(); } catch (e) { toast(e.message); }
    });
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

  // ---------- boot ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('OneSignalSDKWorker.js', { scope: './' }).catch(() => { });
  render();
  loadSite().then(() => { const r = route(); if (!r.startsWith('/app') && r !== '/login') render(); });
})();

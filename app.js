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
    filter: 'all', zoneFilter: 'all', q: ''
  };
  const ZONE_ORDER = ['Main Block Zone', 'Annexe Block Zone', 'Chemical Zone', 'KSK Campus', 'Girls', 'Unassigned'];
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
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  function render() {
    const r = route();
    if (r.startsWith('/app')) {
      if (!S.token) { location.hash = '#/login'; return; }
      const sub = r.split('/')[2] || 'home';
      return ({ home: renderHome, joining: renderJoining, dashboard: renderDashboard }[sub] || renderHome)();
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
    try { await fetchList(); } catch (e) { toast(e.message); }
    const fresh = S.items.filter(a => a.status === NEW).length;
    const late = S.items.filter(isLate).length;
    const showPush = cfg().oneSignalAppId && !pushEnabled();
    document.querySelector('.main').innerHTML = `
      <div class="greet">Assalam-o-Alaikum, ${esc(u.name || '')}</div>
      <div class="greet-sub">${esc(roleText())}</div>
      ${showPush ? `<div class="notice">Turn on notifications to be alerted when someone applies. <button class="linkbtn" id="pushBtn">Enable notifications</button></div>` : ''}
      <div class="tiles">
        <a class="tile" href="#/app/joining"><div class="ic">${I.inbox}</div>${fresh ? `<span class="badge">${fresh}</span>` : ''}<div><b>Membership Requests</b><small>${late ? late + ' overdue · ' : ''}${S.items.length} total</small></div></a>
        ${isAdmin() ? `<a class="tile" href="#/app/dashboard"><div class="ic" style="background:#fdeef0;color:var(--red)">${I.chart}</div><div><b>Zone Dashboard</b><small>Progress by zone</small></div></a>` : ''}
        <div class="tile soon"><div class="ic" style="background:#eaf6ef;color:var(--green)">${I.users}</div><span class="badge soon">Soon</span><div><b>Tanzeem</b><small>Karkunan · Rufaqa · Arkan</small></div></div>
        <div class="tile soon"><div class="ic" style="background:#fff5dc;color:var(--amber)">${I.file}</div><span class="badge soon">Soon</span><div><b>Monthly Report</b><small>Zone report form</small></div></div>
        <div class="tile soon"><div class="ic" style="background:#eef1f6;color:var(--muted)">${I.wallet}</div><span class="badge soon">Soon</span><div><b>Finance</b><small>Bait-ul-Maal</small></div></div>
        <div class="tile soon"><div class="ic" style="background:#f2edfb;color:#5b3fb0">${I.media}</div><span class="badge soon">Soon</span><div><b>Media</b><small>Posts & pages</small></div></div>
      </div>`;
    const pb = document.getElementById('pushBtn'); if (pb) pb.onclick = askPush;
  }

  // ---------- requests list ----------
  async function renderJoining() {
    shell('Membership Requests', isAdmin() ? 'All zones' : S.user.zone, '<div class="spinner"></div>', '#/app');
    try { await fetchList(); } catch (e) { toast(e.message); }
    drawJoining();
  }
  const FILTERS = [['all', 'All'], ['new', 'New'], ['late', 'Overdue'], ['Contacted', 'Contacted'], ['Meeting done', 'Meeting done'], ['Added to group', 'Added to group'], ['No response', 'No response'], ['Not interested', 'Not interested'], ['Wrong number', 'Wrong number']];
  function applyFilters(list) {
    return list.filter(a => {
      if (S.zoneFilter !== 'all' && a.zone !== S.zoneFilter) return false;
      if (S.filter === 'new' && a.status !== NEW) return false;
      if (S.filter === 'late' && !isLate(a)) return false;
      if (!['all', 'new', 'late'].includes(S.filter) && a.status !== S.filter) return false;
      if (S.q) { const q = S.q.toLowerCase(); if (![a.name, a.phone, a.reg, a.dept].join(' ').toLowerCase().includes(q)) return false; }
      return true;
    });
  }
  function count(key) {
    const base = S.items.filter(a => S.zoneFilter === 'all' || a.zone === S.zoneFilter);
    if (key === 'all') return base.length;
    if (key === 'new') return base.filter(a => a.status === NEW).length;
    if (key === 'late') return base.filter(isLate).length;
    return base.filter(a => a.status === key).length;
  }
  function drawJoining() {
    const zones = ZONE_ORDER.filter(z => S.items.some(a => a.zone === z));
    const list = applyFilters(S.items);
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar">
        <div class="search">${I.search}<input class="input" id="q" placeholder="Search name, phone or reg. no." value="${esc(S.q)}"></div>
        <button class="icon-btn" style="background:#fff;color:var(--ink-1);box-shadow:var(--shadow);width:46px;height:46px" id="rf" aria-label="Refresh">${I.refresh}</button>
      </div>
      ${isAdmin() && zones.length > 1 ? `<div class="chips">${['all', ...zones].map(z => `<button class="chip ${S.zoneFilter === z ? 'on' : ''}" data-z="${esc(z)}">${z === 'all' ? 'All zones' : esc(z)}</button>`).join('')}</div>` : ''}
      <div class="chips">${FILTERS.map(([k, l]) => { const n = count(k); return (n || ['all', 'new', 'late'].includes(k)) ? `<button class="chip ${S.filter === k ? 'on' : ''}" data-f="${esc(k)}">${l}<span class="n">${n}</span></button>` : ''; }).join('')}</div>
      <div class="list">${list.length ? list.map(card).join('') : `<div class="empty">${I.inbox}<div>No requests match this filter</div></div>`}</div>`;
    main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.filter = b.dataset.f; drawJoining(); });
    main.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { S.zoneFilter = b.dataset.z; drawJoining(); });
    bindCards(main);
    const q = document.getElementById('q');
    q.oninput = () => { S.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; drawJoining(); const n = document.getElementById('q'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
    document.getElementById('rf').onclick = renderJoining;
  }
  function bindCards(root) {
    root.querySelectorAll('[data-upd]').forEach(b => b.onclick = () => openUpdate(b.dataset.upd));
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
      </div></div>`;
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
      ${isAdmin() ? `<div class="field"><label>Zone</label><select class="input" id="uz">${ZONE_ORDER.map(z => `<option ${z === a.zone ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>Assigned to</label><input class="input" id="ua" value="${esc(a.assignedTo || '')}" placeholder="e.g. Ali Zain"></div>
      <div class="field"><label>Notes</label><textarea class="input" id="un" placeholder="What was discussed?">${esc(a.note || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="us">Save</button>`);
    s.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { chosen = b.dataset.st; s.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelector('#us').onclick = async () => {
      const btn = s.querySelector('#us'); btn.disabled = true; btn.textContent = 'Saving…';
      const body = { id, status: chosen, note: s.querySelector('#un').value, assignedTo: s.querySelector('#ua').value };
      const uz = s.querySelector('#uz'); if (uz) body.zone = uz.value;
      try {
        await api('update', body);
        Object.assign(a, { status: chosen, note: body.note, assignedTo: body.assignedTo, updatedBy: S.user.name, zone: body.zone || a.zone });
        s.remove(); toast('Saved');
        if (route() === '/app/dashboard') renderDashboard(); else drawJoining();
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
    stats.sort((a, b) => ZONE_ORDER.indexOf(a.zone) - ZONE_ORDER.indexOf(b.zone));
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

  // ---------- boot ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('OneSignalSDKWorker.js', { scope: './' }).catch(() => { });
  render();
  loadSite().then(() => { const r = route(); if (!r.startsWith('/app') && r !== '/login') render(); });
})();

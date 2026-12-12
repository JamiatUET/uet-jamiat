/* UET Jamiat — app */
(function () {
  'use strict';
  const API = (window.APP_CONFIG && window.APP_CONFIG.API_URL || '').trim();
  const $app = document.getElementById('app');
  const S = {
    token: localStorage.getItem('uj_token') || '',
    user: JSON.parse(localStorage.getItem('uj_user') || 'null'),
    config: JSON.parse(localStorage.getItem('uj_config') || '{}'),
    items: [], statuses: [], lateHours: 48, stats: [],
    filter: 'all', zoneFilter: 'all', q: ''
  };
  const ZONE_ORDER = ['Main Block Zone', 'Annexe Block Zone', 'Chemical Zone', 'KSK Campus', 'Girls', 'Unassigned'];

  // ---------- icons ----------
  const I = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.4-.5.3-.5v-.5c0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c.7.3 1.3.5 1.7.6a4.2 4.2 0 0 0 1.9.1 3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6zm8.4-18.2A11.8 11.8 0 0 0 1.8 17.8L.1 24l6.3-1.7a11.8 11.8 0 0 0 5.6 1.4 11.8 11.8 0 0 0 8.4-20.1z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h2M2 10h20"/></svg>',
    media: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>'
  };

  // ---------- helpers ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600); }
  function ago(iso) {
    const d = (Date.now() - new Date(iso).getTime()) / 1000;
    if (isNaN(d)) return '';
    if (d < 3600) return Math.max(1, Math.round(d / 60)) + ' min pehle';
    if (d < 86400) return Math.round(d / 3600) + ' ghante pehle';
    return Math.round(d / 86400) + ' din pehle';
  }
  const isLate = a => a.status === 'Naya' && (Date.now() - new Date(a.timestamp).getTime()) > S.lateHours * 3600 * 1000;
  const stClass = s => 'st-' + String(s || 'Naya').split(' ')[0];
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  function waLink(p) { let d = String(p || '').replace(/\D/g, ''); if (d[0] === '0') d = '92' + d.slice(1); return 'https://wa.me/' + d; }
  const isAdmin = () => S.user && S.user.role === 'admin';

  async function api(action, body = {}) {
    if (window.MOCK_API) return window.MOCK_API(action, Object.assign({ token: S.token }, body));
    if (!API) throw new Error('NO_API');
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, token: S.token }, body)) });
    const j = await r.json();
    if (!j.ok && j.error === 'SESSION_EXPIRED') { logout(true); throw new Error('Session khatam ho gaya, dobara login karein'); }
    if (!j.ok) throw new Error(j.error || 'Kuch ghalat ho gaya');
    return j;
  }

  async function loadConfig() {
    try { const j = await api('config'); S.config = j.config || {}; localStorage.setItem('uj_config', JSON.stringify(S.config)); } catch (e) { }
    initPush();
  }

  // ---------- push (OneSignal) ----------
  let pushReady = false;
  function initPush() {
    if (pushReady || !S.config.oneSignalAppId) return;
    pushReady = true;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(async function (OneSignal) {
      try {
        const base = location.pathname.replace(/[^/]*$/, '');
        await OneSignal.init({ appId: S.config.oneSignalAppId, serviceWorkerPath: base.slice(1) + 'OneSignalSDKWorker.js', serviceWorkerParam: { scope: base }, allowLocalhostAsSecureOrigin: true });
        if (S.user) await OneSignal.login(S.user.username);
      } catch (e) { console.warn('push', e); }
    });
  }
  function pushLogin() { if (window.OneSignalDeferred && S.user) OneSignalDeferred.push(async O => { try { await O.login(S.user.username); } catch (e) { } }); }
  function askPush() {
    if (!S.config.oneSignalAppId) return toast('Notifications abhi set nahi hui (Config sheet dekhein)');
    OneSignalDeferred.push(async O => { try { await O.Notifications.requestPermission(); await O.login(S.user.username); toast(O.Notifications.permission ? 'Notifications on ho gayi' : 'Ijazat nahi mili'); render(); } catch (e) { toast('Notifications on nahi ho saki'); } });
  }
  function pushEnabled() { try { return window.OneSignal && OneSignal.Notifications && OneSignal.Notifications.permission; } catch (e) { return false; } }

  // ---------- routes ----------
  function route() { return (location.hash || '#/').slice(1); }
  window.addEventListener('hashchange', render);

  function render() {
    const r = route();
    if (r.startsWith('/app')) {
      if (!S.token) { location.hash = '#/login'; return; }
      const sub = r.split('/')[2] || 'home';
      return ({ home: renderHome, joining: renderJoining, dashboard: renderDashboard }[sub] || renderHome)();
    }
    if (r === '/login') return S.token ? (location.hash = '#/app') : renderLogin();
    return renderLanding();
  }

  // ---------- landing ----------
  function renderLanding() {
    const form = S.config.formLink;
    $app.innerHTML = `
    <header class="hero">
      <div class="topbar">
        <div class="brand"><img src="jamiat.png" alt=""> UET Jamiat</div>
        <a class="btn btn-ghost btn-sm" href="#/login">${S.token ? 'App kholein' : 'Login'}</a>
      </div>
      <div class="hero-inner">
        <div class="logos"><img src="jamiat.png" alt="Islami Jamiat Talaba"><img class="uet" src="uet.png" alt="UET Lahore"></div>
        <h1>Islami Jamiat Talaba</h1>
        <div class="ur ur-title">اسلامی جمعیت طلبہ — یو ای ٹی لاہور</div>
        <p class="lead">University of Engineering &amp; Technology, Lahore — talaba ki tanzeem, dawat aur tarbiyat ka safar.</p>
        <div class="cta">
          ${form ? `<a class="btn btn-white" href="${esc(form)}" target="_blank" rel="noopener">Jamiat join karein</a>` : ''}
          <a class="btn btn-ghost" href="#/login">Zimmedaran ka login</a>
        </div>
      </div>
    </header>
    <section class="section">
      <h2>Hamara kaam</h2>
      <div class="pillars">
        <div class="pillar"><h3>Dawat</h3><p>Talaba tak deen ka paigham pohnchana, unse mulaqat aur rabta.</p></div>
        <div class="pillar"><h3>Tanzeem</h3><p>Har department aur har zone mein munazzam kaam — karkunan se arkan tak.</p></div>
        <div class="pillar"><h3>Tarbiyat</h3><p>Study circles, dars-e-Quran aur ijtimaat ke zariye kirdar sazi.</p></div>
      </div>
    </section>
    ${form ? `<section class="section"><div class="join-band"><div><h3>Hamare saath shamil hon</h3><p>Form bharein — aap ke department ke zimmedar khud aap se rabta karenge.</p></div><a class="btn btn-white" href="${esc(form)}" target="_blank" rel="noopener">Form bharein</a></div></section>` : ''}
    <footer>© ${new Date().getFullYear()} Islami Jamiat Talaba, UET Lahore</footer>`;
  }

  // ---------- login ----------
  function renderLogin() {
    $app.innerHTML = `
    <div class="login-wrap"><form class="login-card" id="lf" autocomplete="on">
      <div class="logos"><img src="jamiat.png" alt=""><img src="uet.png" alt=""></div>
      <h2>UET Jamiat</h2>
      <div class="sub">Zimmedaran ka login</div>
      ${API || window.MOCK_API ? '' : '<div class="notice">Setup abhi mukammal nahi: <b>config.js</b> mein API_URL dalna baqi hai.</div>'}
      <div class="field"><label>Username</label><input class="input" name="u" autocapitalize="none" autocomplete="username" required></div>
      <div class="field"><label>Password</label><input class="input" name="p" type="password" autocomplete="current-password" required></div>
      <div class="err" id="le"></div>
      <button class="btn btn-navy btn-block" id="lb">Login</button>
      <a class="back-link" href="#/">← Wapas</a>
    </form></div>`;
    document.getElementById('lf').onsubmit = async e => {
      e.preventDefault();
      const b = document.getElementById('lb'), er = document.getElementById('le');
      b.disabled = true; b.textContent = 'Ruko…'; er.textContent = '';
      try {
        const j = await api('login', { username: e.target.u.value, password: e.target.p.value });
        S.token = j.token; S.user = j.user;
        localStorage.setItem('uj_token', S.token); localStorage.setItem('uj_user', JSON.stringify(S.user));
        pushLogin();
        location.hash = '#/app';
      } catch (err) { er.textContent = err.message === 'NO_API' ? 'API_URL set nahi hai' : err.message; b.disabled = false; b.textContent = 'Login'; }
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
      ${back ? `<a class="icon-btn" href="${back}" aria-label="Wapas">${I.back}</a>` : '<img src="jamiat.png" alt="">'}
      <div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>
      <button class="icon-btn" id="menuBtn" aria-label="Menu">${I.key}</button>
      <button class="icon-btn" id="outBtn" aria-label="Logout">${I.logout}</button>
    </div>
    <main class="main">${body}</main>`;
    document.getElementById('outBtn').onclick = () => { if (confirmBox('Logout karna hai?')) logout(); };
    document.getElementById('menuBtn').onclick = openPasswordSheet;
  }
  function confirmBox(m) { return window.confirm(m); }

  async function fetchList() {
    const j = await api('list');
    S.items = j.items || []; S.statuses = j.statuses || []; S.lateHours = j.lateHours || 48;
  }

  async function renderHome() {
    const u = S.user || {};
    const roleTxt = isAdmin() ? 'Nazim Jamia' : ('Nazim — ' + u.zone);
    shell('UET Jamiat', u.name === roleTxt ? roleTxt : u.name + ' · ' + roleTxt, '<div class="spinner"></div>');
    try { await fetchList(); } catch (e) { toast(e.message); }
    const naya = S.items.filter(a => a.status === 'Naya').length;
    const late = S.items.filter(isLate).length;
    const showPushNote = S.config.oneSignalAppId && !pushEnabled();
    document.querySelector('.main').innerHTML = `
      <div class="greet">Assalam o Alaikum, ${esc(u.name || '')}</div>
      <div class="greet-sub">${esc(roleTxt)}</div>
      ${showPushNote ? `<div class="notice">${I.bell.replace('<svg', '<svg style="width:16px;vertical-align:-3px"')} Naye bandon ki notification ke liye <button class="linkbtn" id="pushBtn">notifications on karein</button>.</div>` : ''}
      <div class="tiles">
        <a class="tile" href="#/app/joining"><div class="ic">${I.inbox}</div>${naya ? `<span class="badge">${naya}</span>` : ''}<div><b>Joining Requests</b><small>${late ? late + ' late · ' : ''}${S.items.length} kul</small></div></a>
        ${isAdmin() ? `<a class="tile" href="#/app/dashboard"><div class="ic" style="background:#fdeef0;color:var(--red)">${I.chart}</div><div><b>Zone Dashboard</b><small>Har zone ka hisaab</small></div></a>` : ''}
        <div class="tile soon"><div class="ic" style="background:#eaf6ef;color:var(--green)">${I.users}</div><span class="badge soon">Jald</span><div><b>Tanzeem</b><small>Karkunan · Rufaqa · Arkan</small></div></div>
        <div class="tile soon"><div class="ic" style="background:#fff5dc;color:var(--amber)">${I.file}</div><span class="badge soon">Jald</span><div><b>Mahana Report</b><small>Zone report form</small></div></div>
        <div class="tile soon"><div class="ic" style="background:#eef1f6;color:var(--muted)">${I.wallet}</div><span class="badge soon">Jald</span><div><b>Finance</b><small>Bait-ul-Maal</small></div></div>
        <div class="tile soon"><div class="ic" style="background:#f2edfb;color:#5b3fb0">${I.media}</div><span class="badge soon">Jald</span><div><b>Media</b><small>Posts aur pages</small></div></div>
      </div>`;
    const pb = document.getElementById('pushBtn'); if (pb) pb.onclick = askPush;
  }

  // ---------- joining list ----------
  async function renderJoining() {
    shell('Joining Requests', isAdmin() ? 'Tamam zones' : S.user.zone, '<div class="spinner"></div>', '#/app');
    try { await fetchList(); } catch (e) { toast(e.message); }
    drawJoining();
  }

  const FILTERS = [
    ['all', 'Sab'], ['naya', 'Naye'], ['late', 'Late'], ['Rabta ho gaya', 'Rabta hua'], ['Mulaqat hui', 'Mulaqat'],
    ['Group mein add', 'Group mein'], ['Jawab nahi mila', 'Jawab nahi'], ['Dilchaspi nahi', 'Dilchaspi nahi'], ['Ghalat number', 'Ghalat no.']
  ];
  function applyFilters(list) {
    return list.filter(a => {
      if (S.zoneFilter !== 'all' && a.zone !== S.zoneFilter) return false;
      if (S.filter === 'naya' && a.status !== 'Naya') return false;
      if (S.filter === 'late' && !isLate(a)) return false;
      if (!['all', 'naya', 'late'].includes(S.filter) && a.status !== S.filter) return false;
      if (S.q) { const q = S.q.toLowerCase(); if (![a.name, a.phone, a.reg, a.dept].join(' ').toLowerCase().includes(q)) return false; }
      return true;
    });
  }
  function count(key) {
    const base = S.items.filter(a => S.zoneFilter === 'all' || a.zone === S.zoneFilter);
    if (key === 'all') return base.length;
    if (key === 'naya') return base.filter(a => a.status === 'Naya').length;
    if (key === 'late') return base.filter(isLate).length;
    return base.filter(a => a.status === key).length;
  }
  function drawJoining() {
    const zones = ZONE_ORDER.filter(z => S.items.some(a => a.zone === z));
    const list = applyFilters(S.items);
    const main = document.querySelector('.main');
    main.innerHTML = `
      <div class="toolbar">
        <div class="search">${I.search}<input class="input" id="q" placeholder="Naam, phone ya roll no." value="${esc(S.q)}"></div>
        <button class="icon-btn" style="background:#fff;color:var(--navy);box-shadow:var(--shadow);width:46px;height:46px" id="rf" aria-label="Refresh">${I.refresh}</button>
      </div>
      ${isAdmin() && zones.length > 1 ? `<div class="chips">${['all', ...zones].map(z => `<button class="chip ${S.zoneFilter === z ? 'on' : ''}" data-z="${esc(z)}">${z === 'all' ? 'Tamam zones' : esc(z)}</button>`).join('')}</div>` : ''}
      <div class="chips">${FILTERS.map(([k, l]) => { const n = count(k); return (n || ['all', 'naya', 'late'].includes(k)) ? `<button class="chip ${S.filter === k ? 'on' : ''}" data-f="${esc(k)}">${l}<span class="n">${n}</span></button>` : ''; }).join('')}</div>
      <div class="list">${list.length ? list.map(card).join('') : `<div class="empty">${I.inbox}<div>Is filter mein koi banda nahi</div></div>`}</div>`;
    main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.filter = b.dataset.f; drawJoining(); });
    main.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { S.zoneFilter = b.dataset.z; drawJoining(); });
    main.querySelectorAll('[data-upd]').forEach(b => b.onclick = () => openUpdate(b.dataset.upd));
    main.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { if (!e.target.closest('a,button')) openUpdate(b.dataset.open); });
    const q = document.getElementById('q');
    q.oninput = () => { S.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; drawJoining(); const n = document.getElementById('q'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
    document.getElementById('rf').onclick = renderJoining;
  }
  function card(a) {
    const late = isLate(a);
    const pill = late ? `<span class="pill st-late">Late · ${esc(ago(a.timestamp))}</span>` : `<span class="pill ${stClass(a.status)}">${esc(a.status)}</span>`;
    return `<div class="card ${late ? 'late' : ''}" data-open="${esc(a.id)}">
      <div class="row1"><div class="avatar">${esc(initials(a.name))}</div>
        <div class="who"><b>${esc(a.name || 'Naam nahi likha')}</b><span>${esc(a.dept || a.code || 'Department na-maloom')}${isAdmin() ? ' · ' + esc(a.zone) : ''}</span></div>${pill}</div>
      <div class="meta"><span>Roll no: <i>${esc(a.reg || '—')}</i></span><span>Form: <i>${esc(ago(a.timestamp))}</i></span>${a.updatedBy ? `<span>Update: <i>${esc(a.updatedBy)}</i></span>` : ''}</div>
      ${a.note ? `<div class="note">${esc(a.note)}</div>` : ''}
      <div class="actions">
        ${a.phone ? `<a class="btn btn-call" href="tel:${esc(a.phone)}">${I.phone} Call</a><a class="btn btn-wa" href="${waLink(a.phone)}" target="_blank" rel="noopener">${I.wa} WhatsApp</a>` : ''}
        <button class="btn btn-upd" data-upd="${esc(a.id)}">${I.edit} Status</button>
      </div></div>`;
  }

  // ---------- update sheet ----------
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
      <h3>${esc(a.name || 'Banda')}</h3>
      <div class="sub">${esc(a.dept || a.code || '')} · ${esc(a.reg || '')} · ${esc(a.phone || '')}</div>
      ${extra ? `<details style="margin-bottom:12px"><summary style="cursor:pointer;color:var(--blue);font-weight:600;font-size:14px;margin-bottom:8px">Form ki tamam maloomat</summary><dl class="kv">${extra}</dl></details>` : ''}
      <div class="field"><label>Status</label><div class="opts">${S.statuses.map(st => `<button class="opt ${st === chosen ? 'on' : ''}" data-st="${esc(st)}">${esc(st)}</button>`).join('')}</div></div>
      ${isAdmin() ? `<div class="field"><label>Zone (zaroorat ho to badlein)</label><select class="input" id="uz">${ZONE_ORDER.map(z => `<option ${z === a.zone ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>Kis ke hawale (halqa / zimmedar)</label><input class="input" id="ua" value="${esc(a.assignedTo || '')}" placeholder="Masalan: Ali Zain"></div>
      <div class="field"><label>Note</label><textarea class="input" id="un" placeholder="Kya baat hui?">${esc(a.note || '')}</textarea></div>
      <button class="btn btn-navy btn-block" id="us">Save karein</button>`);
    s.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { chosen = b.dataset.st; s.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelector('#us').onclick = async () => {
      const btn = s.querySelector('#us'); btn.disabled = true; btn.textContent = 'Save ho raha hai…';
      const body = { id, status: chosen, note: s.querySelector('#un').value, assignedTo: s.querySelector('#ua').value };
      const uz = s.querySelector('#uz'); if (uz) body.zone = uz.value;
      try {
        await api('update', body);
        Object.assign(a, { status: chosen, note: body.note, assignedTo: body.assignedTo, updatedBy: S.user.name, zone: body.zone || a.zone });
        s.remove(); toast('Save ho gaya'); drawJoining();
      } catch (e) { toast(e.message); btn.disabled = false; btn.textContent = 'Save karein'; }
    };
  }

  function openPasswordSheet() {
    const s = sheet(`<h3>Password badlein</h3><div class="sub">${esc(S.user.username)}</div>
      ${S.config.oneSignalAppId ? `<button class="btn btn-block" style="background:var(--blue-soft);color:var(--navy);margin-bottom:14px" id="pn">${I.bell} Notifications on karein</button>` : ''}
      <div class="field"><label>Purana password</label><input class="input" type="password" id="po"></div>
      <div class="field"><label>Naya password (kam az kam 6 huroof)</label><input class="input" type="password" id="pw"></div>
      <button class="btn btn-navy btn-block" id="ps">Badlein</button>`);
    const pn = s.querySelector('#pn'); if (pn) pn.onclick = () => { s.remove(); askPush(); };
    s.querySelector('#ps').onclick = async () => {
      try { await api('changePassword', { oldPassword: s.querySelector('#po').value, newPassword: s.querySelector('#pw').value }); s.remove(); toast('Password badal gaya'); }
      catch (e) { toast(e.message); }
    };
  }

  // ---------- admin dashboard ----------
  async function renderDashboard() {
    shell('Zone Dashboard', 'Nazim Jamia', '<div class="spinner"></div>', '#/app');
    let stats = [];
    try { const j = await api('stats'); stats = j.stats || []; if (!S.items.length) await fetchList(); } catch (e) { toast(e.message); }
    stats.sort((a, b) => ZONE_ORDER.indexOf(a.zone) - ZONE_ORDER.indexOf(b.zone));
    const T = stats.reduce((t, z) => { ['total', 'naya', 'late', 'contacted', 'joined'].forEach(k => t[k] += z[k]); return t; }, { total: 0, naya: 0, late: 0, contacted: 0, joined: 0 });
    const pct = T.total ? Math.round(T.contacted * 100 / T.total) : 0;
    const lateList = S.items.filter(isLate).slice(0, 8);
    document.querySelector('.main').innerHTML = `
      <div class="kpis">
        <div class="kpi blue"><b>${T.total}</b><span>Kul requests</span></div>
        <div class="kpi"><b>${T.naya}</b><span>Rabta baqi</span></div>
        <div class="kpi red"><b>${T.late}</b><span>Late (${S.lateHours}h+)</span></div>
        <div class="kpi green"><b>${T.joined}</b><span>Mulaqat / Group</span></div>
      </div>
      <div class="card"><b style="font-size:14px">Rabta ho chuka: ${pct}%</b><div class="progress"><i style="width:${pct}%"></i></div></div>
      <h3 class="h-sec">Zone-wise</h3>
      <table class="zt"><tr><th>Zone</th><th>Kul</th><th>Baqi</th><th>Late</th><th>Rabta</th><th>Join</th></tr>
        ${stats.map(z => `<tr><td>${esc(z.zone)}</td><td>${z.total}</td><td>${z.naya}</td><td class="${z.late ? 'red' : ''}">${z.late}</td><td>${z.contacted}</td><td>${z.joined}</td></tr>`).join('')}
        <tr class="tot"><td>Total</td><td>${T.total}</td><td>${T.naya}</td><td class="${T.late ? 'red' : ''}">${T.late}</td><td>${T.contacted}</td><td>${T.joined}</td></tr>
      </table>
      ${lateList.length ? `<h3 class="h-sec">Sab se purane — rabta nahi hua</h3><div class="list">${lateList.map(card).join('')}</div>` : ''}`;
    document.querySelectorAll('[data-upd]').forEach(b => b.onclick = () => openUpdate(b.dataset.upd));
  }

  // ---------- boot ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('OneSignalSDKWorker.js', { scope: './' }).catch(() => { });
  render();
  loadConfig().then(() => { if (route() === '/' || route() === '') renderLanding(); });
})();

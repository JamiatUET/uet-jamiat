// Screens: Home, Tanzeem, Membership Requests, Events.
import { S, LEVELS, LV_SHORT, ZONES, REQ_STATUSES, CONTACT_STATUSES, can, isAdmin, people, inTanzeem, savePerson, myName, unitByName } from './store.js';
import { esc, shell, sheet, toast, chips, select, phoneButtons, initials, since, I, $, $$ } from './ui.js';
import { openPerson } from './person.js';

const LV_CLASS = { Karkun: 'lv-k', Rafiq: 'lv-r', Umeedwar: 'lv-u', Rukn: 'lv-a' };
const zoneOf = p => p.zone || '';
const roleLine = () => ((S.me && S.me.roles) || []).map(r => r.type + (r.unit && r.unit !== 'UET' ? ' — ' + r.unit : '')).join(' · ') || 'Member';

// ---------- Home ----------
export function home() {
  const all = people(), reqs = all.filter(p => p.request), fresh = reqs.filter(p => !inTanzeem(p) && (p.request.status || 'New') === 'New').length;
  const main = shell('Jamiat UET', myName() + ' · ' + roleLine(), '');
  main.innerHTML = `<div class="tiles">
    ${can('requests') ? `<a class="tile" href="#/requests"><div class="ic">${I.inbox}</div>${fresh ? `<span class="badge">${fresh}</span>` : ''}<div><b>Membership Requests</b><small>${reqs.length} forms · ${reqs.filter(inTanzeem).length} in Tanzeem</small></div></a>` : ''}
    ${can('tanzeem') || can('requests') ? `<a class="tile" href="#/tanzeem"><div class="ic" style="background:#e3f5ec;color:var(--green)">${I.users}</div><div><b>Tanzeem</b><small>${all.filter(inTanzeem).length} log</small></div></a>` : ''}
    ${can('events') ? `<a class="tile" href="#/events"><div class="ic" style="background:#fff5dc;color:var(--amber)">${I.star}</div><div><b>Events</b><small>Participants se rabta</small></div></a>` : ''}
    <a class="tile" href="../#/app"><div class="ic" style="background:#f2edfb;color:#5b3fb0">${I.ext}</div><div><b>Purani app</b><small>Finance, Media, Reports (abhi wahan)</small></div></a>
  </div>`;
}

// ---------- Tanzeem ----------
const TZ = { level: 'all', status: 'all', zone: 'all', q: '' };
export function tanzeem() {
  const base = people().filter(inTanzeem).filter(p => (TZ.zone === 'all' || zoneOf(p) === TZ.zone)
    && (!TZ.q || [p.name, p.phone, p.reg, p.dept, p.hostel].join(' ').toLowerCase().includes(TZ.q.toLowerCase())));
  const byStatus = base.filter(p => TZ.status === 'all' || (p.status || 'Active') === TZ.status);
  const list = byStatus.filter(p => TZ.level === 'all' || p.level === TZ.level)
    .sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level) || a.name.localeCompare(b.name));
  const zones = S.me.all ? ZONES.concat(['UET']) : [...new Set(base.map(zoneOf))];
  const main = shell('Tanzeem', TZ.zone === 'all' ? 'Sab' : TZ.zone, '', '#/');
  main.innerHTML = `
    <div class="toolbar"><div class="search">${I.search}<input class="input" id="q" placeholder="Naam, reg no, phone" value="${esc(TZ.q)}"></div></div>
    <div class="lvseg">${['all', ...LEVELS.slice().reverse()].map(l => `<button class="${TZ.level === l ? 'on' : ''} ${LV_CLASS[l] || ''}" data-lv="${l}"><b>${l === 'all' ? byStatus.length : byStatus.filter(p => p.level === l).length}</b><span>${l === 'all' ? 'All' : LV_SHORT[l]}</span></button>`).join('')}</div>
    ${chips([['all', 'All', base.length], ['Active', 'Active', base.filter(p => (p.status || 'Active') === 'Active').length], ['Inactive', 'Inactive', base.filter(p => p.status === 'Inactive').length]], TZ.status, 'st')}
    ${zones.length > 1 ? chips([['all', 'All zones']].concat(zones.map(z => [z, z])), TZ.zone, 'z') : ''}
    <div class="mhead"><span>${list.length} log</span></div>
    <div class="mlist">${list.length ? list.map(memberCard).join('') : `<div class="empty">${I.users}<div>${S.ready ? 'Koi nahi mila' : 'Load ho raha hai…'}</div></div>`}</div>`;
  $$('[data-lv]', main).forEach(b => b.onclick = () => { TZ.level = b.dataset.lv; tanzeem(); });
  $$('[data-st]', main).forEach(b => b.onclick = () => { TZ.status = b.dataset.st; tanzeem(); });
  $$('[data-z]', main).forEach(b => b.onclick = () => { TZ.zone = b.dataset.z; tanzeem(); });
  $$('[data-p]', main).forEach(b => b.onclick = e => { if (!e.target.closest('a,button')) openPerson(S.people.get(b.dataset.p)); });
  searchBox('#q', v => { TZ.q = v; tanzeem(); });
}
function memberCard(p) {
  const resp = (p.roles || []).map(r => r.type + (r.unit && r.unit !== 'UET' ? ' — ' + r.unit : '')).join(', ') || p.resp || '';
  const sinceTxt = (p.level === 'Karkun' || p.level === 'Rafiq') && p.levelSince ? since(p.levelSince) : '';
  return `<div class="mrow" data-p="${esc(p.id)}"><div class="mtop"><span class="av ${LV_CLASS[p.level] || ''}">${esc(initials(p.name))}</span>
    <span class="tx"><b>${esc(p.name)}</b>${resp ? `<small class="rsp">${esc(resp)}</small>` : ''}<small>${esc([p.reg || 'Reg. no. —', sinceTxt, p.status === 'Inactive' ? 'Inactive' : ''].filter(Boolean).join(' · '))}</small></span>
    <span class="lvtag ${LV_CLASS[p.level] || ''}">${LV_SHORT[p.level] || ''}</span></div>${phoneButtons(p)}</div>`;
}

// ---------- Membership Requests ----------
const RQ = { f: 'all', zone: 'all', q: '' };
export function requests() {
  const base = people().filter(p => p.request && p.request.status !== 'Removed')
    .filter(p => (RQ.zone === 'all' || zoneOf(p) === RQ.zone) && (!RQ.q || [p.name, p.phone, p.reg].join(' ').toLowerCase().includes(RQ.q.toLowerCase())));
  const st = p => p.request.status || 'New';
  const groups = { all: base, tz: base.filter(inTanzeem), new: base.filter(p => !inTanzeem(p) && st(p) === 'New'), done: base.filter(p => !inTanzeem(p) && st(p) !== 'New') };
  const list = groups[RQ.f].slice().sort((a, b) => String(b.request.at || '').localeCompare(String(a.request.at || '')));
  const zones = [...new Set(people().filter(p => p.request).map(zoneOf))].sort();
  const main = shell('Membership Requests', RQ.zone === 'all' ? 'Sab' : RQ.zone, '', '#/');
  main.innerHTML = `
    <div class="toolbar"><div class="search">${I.search}<input class="input" id="q" placeholder="Naam, reg no, phone" value="${esc(RQ.q)}"></div></div>
    <div class="kpis k3">${[['all', 'Forms received', 'blue'], ['tz', 'In Tanzeem', 'green'], ['new', 'No response yet', 'red']].map(([k, l, c]) =>
      `<button class="kpi ${c} ${RQ.f === k ? 'sel' : ''}" data-f="${k}"><b>${groups[k].length}</b><span>${l}</span></button>`).join('')}</div>
    ${chips([['all', 'All', groups.all.length], ['new', 'Not responded', groups.new.length], ['done', 'Contacted', groups.done.length], ['tz', 'In Tanzeem', groups.tz.length]], RQ.f, 'f')}
    ${zones.length > 1 ? chips([['all', 'All zones']].concat(zones.map(z => [z, z])), RQ.zone, 'z') : ''}
    <div class="mlist">${list.length ? list.map(reqCard).join('') : `<div class="empty">${I.inbox}<div>${S.ready ? 'Koi form nahi' : 'Load ho raha hai…'}</div></div>`}</div>`;
  $$('[data-f]', main).forEach(b => b.onclick = () => { RQ.f = b.dataset.f; requests(); });
  $$('[data-z]', main).forEach(b => b.onclick = () => { RQ.zone = b.dataset.z; requests(); });
  $$('[data-p]', main).forEach(b => b.onclick = e => { if (!e.target.closest('a,button')) openRequest(S.people.get(b.dataset.p)); });
  searchBox('#q', v => { RQ.q = v; requests(); });
}
function reqCard(p) {
  if (inTanzeem(p)) return `<div class="mrow tzr" data-p="${esc(p.id)}"><div class="mtop"><span class="av ${LV_CLASS[p.level]}">${esc(initials(p.name))}</span>
    <span class="tx"><b>${esc(p.name)}</b><small>${esc(p.reg || 'Reg. no. —')}</small></span><span class="lvtag ${LV_CLASS[p.level]}">${LV_SHORT[p.level]}</span></div></div>`;
  const s = p.request.status || 'New';
  return `<div class="mrow" data-p="${esc(p.id)}"><div class="mtop"><span class="av">${esc(initials(p.name))}</span>
    <span class="tx"><b>${esc(p.name || 'Naam nahi')}</b><small>${esc(p.reg || 'Reg. no. —')}</small><small>Form: ${esc(since(p.request.at))}</small></span>
    <span class="lvtag ${s === 'New' ? 'st-new' : 'st-done'}">${esc(s)}</span></div>${phoneButtons(p)}</div>`;
}
const FQ = [[/full\s*name|^name$/i, 'Name', 1], [/whats\s*app|phone|mobile|contact/i, 'WhatsApp', 2], [/registration|reg\.?\s*no|roll/i, 'Reg. no.', 3], [/campus/i, 'Campus', 4], [/residen|hostel/i, 'Residency', 5], [/home\s*town|city/i, 'Hometown', 6], [/instagram|follow/i, 'Instagram', 9],
  [/aap kya chahte|maqsad/i, 'Kya chahte hain', 20], [/contribute/i, 'Contribute kaise', 21], [/sawal|confusion|question/i, 'Sawal / confusion', 22]];
function formView(fd) {
  const rows = Object.keys(fd || {}).map(k => { const v = String(fd[k] == null ? '' : fd[k]).trim(); if (!v) return null; const m = FQ.find(q => q[0].test(k)); return { label: m ? m[1] : k, order: m ? m[2] : 50, v }; }).filter(Boolean).sort((a, b) => a.order - b.order);
  if (!rows.length) return '';
  const short = rows.filter(r => r.order < 20 && r.v.length <= 32), long = rows.filter(r => !short.includes(r));
  const val = r => r.order === 21 && r.v.includes(',') ? `<div class="fchips">${r.v.split(/\s*,\s*/).map(x => `<i>${esc(x)}</i>`).join('')}</div>` : `<b>${esc(r.v)}</b>`;
  return `<details class="fresp" open><summary>${I.file} Form response</summary><div class="fgrid">${short.map(r => `<div class="fr"><span>${esc(r.label)}</span><b>${esc(r.v)}</b></div>`).join('')}</div>${long.map(r => `<div class="fr wide"><span>${esc(r.label)}</span>${val(r)}</div>`).join('')}</details>`;
}
function openRequest(p) {
  if (inTanzeem(p)) return openPerson(p);
  let chosen = p.request.status || 'New';
  const s = sheet(`<h3>${esc(p.name)}</h3><div class="subt">${esc([p.reg, p.dept, p.phone].filter(Boolean).join(' · '))}</div>
    ${phoneButtons(p)}${formView(p.request.form)}
    <label class="lbl2">Status</label><div class="opts">${REQ_STATUSES.map(x => `<button class="opt ${x === chosen ? 'on' : ''}" data-s="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div class="field"><label>Note</label><textarea class="input" id="rn">${esc(p.request.note || '')}</textarea></div>
    <button class="btn btn-navy btn-block" id="rs">Save</button>
    <button class="btn btn-block" id="rt" style="margin-top:10px;background:var(--green-soft);color:var(--green)">${I.uplus} Tanzeem mein add karo (Karkun)</button>
    <button class="btn btn-block btn-rm" id="rf" style="margin-top:10px">${I.trash} Fake / ghalat form</button>
    <button class="linkbtn" id="re" style="margin-top:12px">Naam / phone / reg no theek karo</button>`);
  $$('[data-s]', s).forEach(b => b.onclick = () => { chosen = b.dataset.s; $$('[data-s]', s).forEach(x => x.classList.toggle('on', x === b)); });
  const save = f => savePerson(p.id, f).then(() => { toast('Saved'); s.remove(); }).catch(e => toast(e.message));
  $('#rs', s).onclick = () => save({ 'request.status': chosen, 'request.note': $('#rn', s).value, 'request.by': S.email });
  $('#rt', s).onclick = () => save({ level: 'Karkun', levelSince: new Date().toISOString(), 'request.status': 'Added to group' });
  $('#rf', s).onclick = () => { if (confirm('Yeh form hata dein? Dobara nazar nahi aayega.')) save({ 'request.status': 'Removed' }); };
  $('#re', s).onclick = () => { s.remove(); openPerson(p); };
}

// ---------- Events ----------
const EV = { f: 'all', event: 'all', q: '' };
export function events() {
  // Jo Tanzeem mein hai ya jis ne membership form bhara, woh yahan nahi
  const pool = people().filter(p => (p.events || []).length && !inTanzeem(p) && !p.request);
  const names = [...new Set(people().flatMap(p => (p.events || []).map(e => e.e || e.event || '')).filter(Boolean))];
  const base = pool.filter(p => (EV.event === 'all' || (p.events || []).some(e => (e.e || e.event) === EV.event))
    && (!EV.q || [p.name, p.phone, p.reg].join(' ').toLowerCase().includes(EV.q.toLowerCase())));
  const cs = p => (p.contact && p.contact.status) || 'Not contacted';
  const g = { all: base, done: base.filter(p => cs(p) !== 'Not contacted'), not: base.filter(p => cs(p) === 'Not contacted') };
  const list = g[EV.f].slice().sort((a, b) => a.name.localeCompare(b.name)).slice(0, 300);
  const main = shell('Events', EV.event === 'all' ? 'Sab events' : EV.event, '', '#/');
  main.innerHTML = `
    <div class="toolbar"><div class="search">${I.search}<input class="input" id="q" placeholder="Naam, reg no, phone" value="${esc(EV.q)}"></div></div>
    ${names.length > 1 ? chips([['all', 'Sab events']].concat(names.map(n => [n, n])), EV.event, 'ev') : ''}
    ${chips([['all', 'All', g.all.length], ['done', 'Contacted', g.done.length], ['not', 'Not contacted', g.not.length]], EV.f, 'f')}
    <div class="hint" style="text-align:left;margin:0 2px 10px">Tanzeem walay aur form bharne walay is list mein nahi aate.</div>
    <div class="mlist">${list.length ? list.map(evCard).join('') : `<div class="empty">${I.star}<div>${S.ready ? 'Koi nahi' : 'Load ho raha hai…'}</div></div>`}</div>
    ${g[EV.f].length > 300 ? '<div class="hint">Pehle 300 — search se dhoondo</div>' : ''}`;
  $$('[data-f]', main).forEach(b => b.onclick = () => { EV.f = b.dataset.f; events(); });
  $$('[data-ev]', main).forEach(b => b.onclick = () => { EV.event = b.dataset.ev; events(); });
  $$('[data-p]', main).forEach(b => b.onclick = e => { if (!e.target.closest('a,button')) openContact(S.people.get(b.dataset.p)); });
  searchBox('#q', v => { EV.q = v; events(); });
}
function evCard(p) {
  const s = (p.contact && p.contact.status) || 'Not contacted';
  return `<div class="mrow" data-p="${esc(p.id)}"><div class="mtop"><span class="av">${esc(initials(p.name))}</span>
    <span class="tx"><b>${esc(p.name)}</b><small>${esc(p.reg || p.dept || 'Reg. no. —')}</small></span>
    <span class="lvtag ${s === 'Not contacted' ? 'st-new' : 'st-done'}">${esc(s)}</span></div>${phoneButtons(p)}</div>`;
}
function openContact(p) {
  let chosen = (p.contact && p.contact.status) || 'Not contacted';
  const s = sheet(`<h3>${esc(p.name)}</h3><div class="subt">${esc([p.reg, p.dept, p.phone].filter(Boolean).join(' · '))}</div>
    ${phoneButtons(p)}
    <label class="lbl2">Rabta</label><div class="opts">${CONTACT_STATUSES.map(x => `<button class="opt ${x === chosen ? 'on' : ''}" data-s="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div class="field"><label>Note</label><textarea class="input" id="cn">${esc((p.contact && p.contact.note) || '')}</textarea></div>
    <button class="btn btn-navy btn-block" id="cs">Save</button>
    <button class="btn btn-block" id="ct" style="margin-top:10px;background:var(--green-soft);color:var(--green)">${I.uplus} Tanzeem mein add karo (Karkun)</button>`);
  $$('[data-s]', s).forEach(b => b.onclick = () => { chosen = b.dataset.s; $$('[data-s]', s).forEach(x => x.classList.toggle('on', x === b)); });
  const save = f => savePerson(p.id, f).then(() => { toast('Saved'); s.remove(); }).catch(e => toast(e.message));
  $('#cs', s).onclick = () => save({ contact: { status: chosen, note: $('#cn', s).value, by: S.email, at: new Date().toISOString() } });
  $('#ct', s).onclick = () => save({ level: 'Karkun', levelSince: new Date().toISOString() });
}

function searchBox(sel, fn) {
  const q = $(sel); if (!q) return;
  q.oninput = () => { clearTimeout(q._t); q._t = setTimeout(() => { const pos = q.selectionStart; fn(q.value); const n = $(sel); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
}

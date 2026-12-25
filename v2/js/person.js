// Ek bande ka card (sheet): maloomat, zimmedariyan, aur Nazim-e-Jamia ke liye Gmail / status / extra access.
import { S, LEVELS, LV_SHORT, ROLE_TYPES, MODULES, ZONES, isAdmin, manages, unitByName, savePerson, requestRole, getLogin, setLogin, refreshAccess } from './store.js';
import { esc, sheet, toast, select, phoneButtons, $, $$ } from './ui.js';

const UNIT_ROLES = ['Incharge Department', 'Nazim Department', 'Nazim Hostel'];

export function openPerson(p) {
  const units = S.units.filter(u => u.type !== 'Zone');
  const depts = units.filter(u => u.type === 'Department').map(u => u.name).sort();
  const hostels = units.filter(u => u.type === 'Hostel').map(u => u.name).sort();
  const roles = p.roles || [];
  const myZone = unitByName(p.dept) ? unitByName(p.dept).zone : p.zone;
  const canAssign = isAdmin() || (S.me.manageZones || []).length > 0;

  const s = sheet(`
    <h3>${esc(p.name)}</h3>
    <div class="subt">${esc([p.reg, p.dept, p.hostel, p.zone].filter(Boolean).join(' · '))}</div>
    ${phoneButtons(p)}
    <div class="sec">Zimmedariyan</div>
    <div id="roles">${roles.length ? roles.map(r => `<div class="rrow"><b>${esc(r.type)}</b><span>${esc(r.unit && r.unit !== 'UET' ? r.unit : '')}</span>
      ${isAdmin() || (UNIT_ROLES.includes(r.type) && manages((unitByName(r.unit) || {}).zone)) ? `<button class="rx" data-rm="${esc(r.type)}|${esc(r.unit)}">✕</button>` : ''}</div>`).join('') : '<div class="hint" style="text-align:left">Koi zimmedari nahi</div>'}</div>
    ${canAssign ? `<button class="btn btn-sv btn-block" id="addRole" style="margin:8px 0 4px">+ Assign responsibility</button>` : ''}

    <div class="sec">Maloomat</div>
    <div class="field"><label>Naam</label><input class="input" id="pn" value="${esc(p.name)}"></div>
    <div class="two"><div class="field"><label>Phone</label><input class="input" id="pp" inputmode="tel" value="${esc(p.phone || '')}"></div>
      <div class="field"><label>Reg. no.</label><input class="input" id="pr" value="${esc(p.reg || '')}"></div></div>
    <div class="two"><div class="field"><label>Level</label>${select('pl', LEVELS.map(l => [l, LV_SHORT[l]]), p.level, 'Tanzeem mein nahi')}</div>
      <div class="field"><label>Department</label>${select('pd', depts, p.dept, '—')}</div></div>
    <div class="field"><label>Hostel</label>${select('ph', hostels, p.hostel, 'Day scholar / —')}</div>
    ${isAdmin() ? `<div class="field"><label>Status</label>${select('pst', ['Active', 'Inactive'], p.status || 'Active')}</div>` : ''}
    <button class="btn btn-navy btn-block" id="psave">Save</button>

    ${isAdmin() ? `<div class="sec">Login (sirf aap ko nazar aata hai)</div>
      <div class="field"><label>Gmail jis se yeh app mein aaye</label><input class="input" id="pmail" type="email" placeholder="name@gmail.com"></div>
      <button class="btn btn-sv btn-block" id="pmailSave">Gmail save karo</button>
      <div class="sec">Extra access</div>
      <div class="chips" style="flex-wrap:wrap">${Object.entries(MODULES).map(([k, l]) => `<button class="chip ${((p.extraAccess || {}).modules || []).includes(k) ? 'on' : ''}" data-xm="${k}">${esc(l)}</button>`).join('')}</div>
      <label class="lbl2">Kis ka data</label>
      <div class="chips" style="flex-wrap:wrap"><button class="chip ${(p.extraAccess || {}).all ? 'on' : ''}" data-xall="1">Sab</button>${ZONES.map(z => `<button class="chip ${((p.extraAccess || {}).zones || []).includes(z) ? 'on' : ''}" data-xz="${esc(z)}">${esc(z)}</button>`).join('')}</div>
      <button class="btn btn-sv btn-block" id="pxSave" style="margin-top:6px">Extra access save karo</button>` : ''}
  `);

  // Maloomat save
  $('#psave', s).onclick = async () => {
    const f = { name: $('#pn', s).value.trim(), phone: $('#pp', s).value.trim(), reg: $('#pr', s).value.trim(),
      level: $('#pl', s).value, dept: $('#pd', s).value, hostel: $('#ph', s).value };
    if (f.level && !p.level) f.levelSince = new Date().toISOString();
    if (isAdmin()) f.status = $('#pst', s).value;
    // Zone ka wahi ek qaida: larki → Girls, warna department/hostel ka zone (Nazim-e-Jamia/Motamid UET pe)
    if (p.zone !== 'UET') f.zone = p.gender === 'Female' ? 'Girls' : ((unitByName(f.dept) || unitByName(f.hostel) || {}).zone || p.zone || 'Others');
    try { await savePerson(p.id, f); toast('Saved'); s.remove(); } catch (e) { toast('Ijazat nahi: ' + e.message); }
  };

  // Zimmedari hatana
  $$('[data-rm]', s).forEach(b => b.onclick = async () => {
    const [type, unit] = b.dataset.rm.split('|');
    if (!confirm(`${p.name} se "${type}${unit && unit !== 'UET' ? ' — ' + unit : ''}" hatani hai?`)) return;
    await requestRole(p.id, 'remove', type, unit); toast('1 minute mein hat jayegi'); b.closest('.rrow').style.opacity = .4;
  });

  // Zimmedari lagana: kaun si → kis jagah
  const ar = $('#addRole', s);
  if (ar) ar.onclick = () => {
    const types = isAdmin() ? ROLE_TYPES : UNIT_ROLES;
    const r = sheet(`<h3>Assign responsibility</h3><div class="subt">${esc(p.name)}</div>
      <div class="field"><label>Zimmedari</label>${select('rt', types, '', 'Chuno')}</div>
      <div class="field" id="ruBox"></div>
      <button class="btn btn-navy btn-block" id="rok">Lagao</button>`);
    const box = $('#ruBox', r);
    $('#rt', r).onchange = () => {
      const t = $('#rt', r).value;
      const mine = list => isAdmin() ? list : list.filter(n => manages((unitByName(n) || {}).zone));
      if (t === 'Nazim Zone') box.innerHTML = `<label>Zone</label>${select('ru', ZONES, '', 'Chuno')}`;
      else if (t === 'Nazim Hostel') box.innerHTML = `<label>Hostel</label>${select('ru', mine(hostels), '', 'Chuno')}`;
      else if (t === 'Incharge Department' || t === 'Nazim Department') box.innerHTML = `<label>Department</label>${select('ru', mine(depts), p.dept, 'Chuno')}`;
      else box.innerHTML = '';
    };
    $('#rok', r).onclick = async () => {
      const t = $('#rt', r).value, u = $('#ru', r) ? $('#ru', r).value : (t === 'Nazim-e-Jamia' || t === 'Motamid-e-Jamia' ? 'UET' : '');
      if (!t || ($('#ru', r) && !u)) return toast('Zimmedari aur jagah chuno');
      await requestRole(p.id, 'add', t, u); toast('Lag rahi hai — 1 minute mein'); r.remove(); s.remove();
    };
  };

  // Nazim-e-Jamia: Gmail aur extra access
  if (isAdmin()) {
    getLogin(p.id).then(m => { const i = $('#pmail', s); if (i) i.value = m; });
    $('#pmailSave', s).onclick = async () => {
      const m = $('#pmail', s).value.trim();
      if (m && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) return toast('Gmail sahi likho');
      await setLogin(p.id, m); toast(m ? 'Gmail save — 1 minute mein login kar sakega' : 'Login hata diya');
    };
    $$('[data-xm],[data-xz],[data-xall]', s).forEach(b => b.onclick = () => b.classList.toggle('on'));
    $('#pxSave', s).onclick = async () => {
      const x = { modules: $$('[data-xm].on', s).map(b => b.dataset.xm), zones: $$('[data-xz].on', s).map(b => b.dataset.xz), all: !!$('[data-xall].on', s) };
      await savePerson(p.id, { extraAccess: x }); await refreshAccess(); toast('Extra access save — 1 minute mein lagegi');
    };
  }
}

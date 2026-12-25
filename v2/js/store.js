// Data: meri access + jo log mujhe nazar aa sakte hain. Sab live (koi aur badle to yahan bhi badal jaye).
import { db, auth, collection, query, where, onSnapshot, doc, getDoc, updateDoc, addDoc, setDoc, serverTimestamp } from './fb.js';

export const LEVELS = ['Karkun', 'Rafiq', 'Umeedwar', 'Rukn'];
export const LV_SHORT = { Rukn: 'RUKAN', Umeedwar: 'UWR', Rafiq: 'RFQ', Karkun: 'KARKUN', Sabiq: 'SABIQ' };
export const ZONES = ['Main Block Zone', 'Annexe Block Zone', 'Chemical Zone', 'Hostel Zone', 'Girls', 'KSK Campus'];
export const REQ_STATUSES = ['New', 'Contacted', 'Meeting done', 'Added to group', 'No response', 'Not interested', 'Wrong number'];
export const CONTACT_STATUSES = ['Not contacted', 'Contacted', 'Interested', 'Not interested', 'No response', 'Wrong number'];
export const ROLE_TYPES = ['Nazim-e-Jamia', 'Motamid-e-Jamia', 'Nazim Zone', 'Incharge Department', 'Nazim Department', 'Nazim Hostel', 'Media', 'Finance'];
export const MODULES = { requests: 'Membership requests', events: 'Events', tanzeem: 'Tanzeem', expense: 'Add expense', reports: 'Reports', finance: 'Finance', alumni: 'Alumni', media: 'Media' };

export const S = { me: null, email: '', people: new Map(), units: [], ready: false };
const listeners = new Set();
export const onChange = fn => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach(fn => fn());
let unsubs = [];

export const can = m => !!S.me && (S.me.all || (S.me.modules || []).includes(m));
export const isAdmin = () => !!S.me && S.me.admin === true;
export const manages = zone => isAdmin() || (S.me.manageZones || []).includes(zone);
export const unitByName = n => S.units.find(u => u.name === n);
export const inTanzeem = p => LEVELS.includes(p.level);

/** Login ke baad: access parho, phir sirf apne hisse ka data suno. */
export async function start(user) {
  stop();
  S.email = (user.email || '').toLowerCase();
  const a = await getDoc(doc(db, 'access', S.email));
  if (!a.exists()) { S.me = null; S.ready = true; emit(); return false; }
  S.me = a.data();
  unsubs.push(onSnapshot(doc(db, 'access', S.email), d => { S.me = d.exists() ? d.data() : null; emit(); }));
  unsubs.push(onSnapshot(collection(db, 'units'), s => { S.units = s.docs.map(d => ({ id: d.id, ...d.data() })); emit(); }));

  // Har query ke log alag rakho, phir jor do (ek banda do queries mein aaye to bhi ek hi dafa)
  const parts = {};
  const listen = (key, q) => unsubs.push(onSnapshot(q, s => {
    parts[key] = s.docs.map(d => ({ id: d.id, ...d.data() }));
    S.people = new Map(); Object.values(parts).flat().forEach(p => S.people.set(p.id, p));
    S.ready = true; emit();
  }, e => { console.warn(key, e.message); S.ready = true; emit(); }));
  const people = collection(db, 'people');
  if (S.me.all) listen('all', people);
  else {
    const z = S.me.zones || [], u = S.me.units || [];
    if (z.length) listen('zones', query(people, where('zone', 'in', z.slice(0, 30))));
    if (u.length) { listen('dept', query(people, where('dept', 'in', u.slice(0, 30)))); listen('hostel', query(people, where('hostel', 'in', u.slice(0, 30)))); }
    if (can('alumni') || can('finance')) listen('alumni', query(people, where('zone', '==', '')));
    if (!z.length && !u.length && !can('alumni') && !can('finance')) { S.ready = true; emit(); }
  }
  return true;
}
export function stop() { unsubs.forEach(u => u()); unsubs = []; S.people = new Map(); S.me = null; S.ready = false; }

export const people = () => [...S.people.values()];

/** Kisi bande mein tabdeeli (sirf jo fields bheje). Kaun aur kab bhi likha jata hai. */
export function savePerson(id, fields) {
  return updateDoc(doc(db, 'people', id), { ...fields, updatedBy: S.email, updatedAt: serverTimestamp() });
}
export async function addPerson(data) {
  const ref = await addDoc(collection(db, 'people'), { roles: [], roleCount: 0, status: 'Active', ...data, addedBy: S.email, addedAt: serverTimestamp() });
  return ref.id;
}
/** Zimmedari lagana/hatana: darkhwast jati hai, Apps Script 1 minute mein check kar ke lagata hai. */
export function requestRole(personId, action, type, unit) {
  return addDoc(collection(db, 'queue'), { kind: 'role', action, personId, role: { type, unit: unit || '' }, by: S.email, at: serverTimestamp() });
}
export function refreshAccess() { return addDoc(collection(db, 'queue'), { kind: 'access', by: S.email, at: serverTimestamp() }); }
export async function getLogin(personId) { const d = await getDoc(doc(db, 'logins', personId)); return d.exists() ? d.data().email || '' : ''; }
export async function setLogin(personId, email) { await setDoc(doc(db, 'logins', personId), { email: email.trim().toLowerCase() }); return refreshAccess(); }

export const myName = () => (S.me && S.me.name) || (auth.currentUser && auth.currentUser.displayName) || '';

// Firebase wala hissa purani app ko dena: login, data, aur Tanzeem / Requests / Events screens.
import { login, logout, onUser, auth } from './fb.js';
import { S, start, stop, onChange, people, inTanzeem } from './store.js';
import { tanzeem, requests, events } from './pages.js';

let authResolve; const authReady = new Promise(r => { authResolve = r; });
onUser(() => authResolve());

window.FB = {
  authReady,
  login, logout, onUser, start, stop, onChange,
  token: () => auth.currentUser ? auth.currentUser.getIdToken() : Promise.resolve(''),
  user: () => auth.currentUser,
  ready: () => S.ready && !!S.me,
  hasAccess: () => !!S.me,
  people, inTanzeem,
  pages: { tanzeem, joining: requests, events }
};
window.dispatchEvent(new Event('fb-ready'));

/* TaskMint collection data layer (shared by album.html and pack.html).
 *
 * In production the SERVER decides which cards a user owns and which cards a pack gives.
 * Your developer only replaces the functions marked "SERVER" below with real API calls.
 * In this demo they use localStorage so you can click through the full flow.
 */
(function () {
  const STORE = 'tm_owned_demo';
  const IMG = (id, w) => `img/${w}/${id}.webp`;
  let data = null;

  async function load() {
    if (data) return data;
    // cards.js (window.TM_CARDS) works from a plain file; on a server cards.json can be fetched instead
    data = window.TM_CARDS ? structuredClone(window.TM_CARDS) : await fetch('cards.json').then(r => r.json());
    data.byId = Object.fromEntries(data.cards.map(c => [c.id, c]));
    data.worldById = Object.fromEntries(data.worlds.map(w => [w.id, w]));
    return data;
  }

  // ---- SERVER: which card ids does the current user own? ----
  async function getOwned() {
    const raw = localStorage.getItem(STORE);
    if (raw) return JSON.parse(raw);
    // demo start: a believable half-empty album
    const d = await load(), seed = [];
    let s = 7;
    for (const c of d.cards) {
      s = (s * 9301 + 49297) % 233280;
      const p = c.rarity === 'common' ? .55 : c.rarity === 'rare' ? .35 : .22;
      if (s / 233280 < p) seed.push(c.id);
    }
    localStorage.setItem(STORE, JSON.stringify(seed));
    return seed;
  }

  // ---- SERVER: open one pack -> the server rolls 3 cards and saves them to the user ----
  async function openPack() {
    const d = await load();
    const odds = d.odds; // {common:50, rare:30, super:20}
    const roll = () => {
      const x = Math.random() * 100;
      const r = x < odds.super ? 'super' : x < odds.super + odds.rare ? 'rare' : 'common';
      const pool = d.cards.filter(c => c.rarity === r);
      return pool[Math.floor(Math.random() * pool.length)];
    };
    const got = [roll(), roll(), roll()];
    const owned = new Set(await getOwned());
    const result = got.map(c => ({ ...c, isNew: !owned.has(c.id) }));
    got.forEach(c => owned.add(c.id));
    localStorage.setItem(STORE, JSON.stringify([...owned]));
    // reveal order: best card last, so the excitement builds
    const rank = { common: 0, rare: 1, super: 2 };
    return result.sort((a, b) => rank[a.rarity] - rank[b.rarity]);
  }

  // ---- SERVER: pack balance. Packs are FREE: the user earns 1 pack for every $5 of qualified revenue, unlimited, no daily limit ----
  // The server should return how many unopened packs the user has. The demo always allows opening.
  async function getPackInfo() { return { packs: null, canOpen: true, rule: '1 pack for every $5 in qualified revenue · unlimited' }; }

  // ---- SERVER: profile picture. Demo saves the chosen card id in localStorage.
  // Backend hook: replace setAvatar/getAvatar with a call that stores the card id on the user profile
  // (e.g. PATCH /api/me { avatarCardId }) and read it back from the user object. ----
  const AVATAR = 'tm_avatar_demo';
  async function getAvatar() { return localStorage.getItem(AVATAR); }
  async function setAvatar(cardId) { localStorage.setItem(AVATAR, cardId); document.dispatchEvent(new CustomEvent('tm-avatar', { detail: cardId })); return cardId; }

  // small round avatar in the top bar (shows the chosen card, or a placeholder)
  async function initAvatar(el) {
    if (!el) return;
    const paint = id => {
      el.innerHTML = id ? `<img src="${IMG(id, 440)}" alt="">` : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
      el.classList.toggle('has-img', !!id);
      el.title = id ? 'Your profile picture' : 'No profile picture yet';
    };
    paint(await getAvatar());
    document.addEventListener('tm-avatar', e => paint(e.detail));
  }

  // confirmation toast
  function toast(msg) {
    let t = document.getElementById('tmToast');
    if (!t) { t = document.createElement('div'); t.id = 'tmToast'; t.className = 'tm-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function resetDemo() { localStorage.removeItem(STORE); localStorage.removeItem(AVATAR); }

  function worldIcon(w, size) {
    const id = 'ig-' + w.id + '-' + Math.random().toString(36).slice(2, 7);
    return `<svg viewBox="0 0 64 64" width="${size || 24}" height="${size || 24}" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${w.a}"/><stop offset="1" stop-color="${w.b}"/></linearGradient></defs>
      ${w.icon.replaceAll('url(#ig)', `url(#${id})`)}</svg>`;
  }

  // theme: follows the system, the toggle overrides it, same as the landing page
  function initTheme(btn) {
    const saved = localStorage.getItem('tm_theme');
    const sys = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.dataset.theme = saved || sys;
    btn && btn.addEventListener('click', () => {
      const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = t;
      localStorage.setItem('tm_theme', t);
      document.dispatchEvent(new CustomEvent('tm-theme', { detail: t }));
    });
  }

  const RARITY = { common: 'Common', rare: 'Rare', super: 'Super Rare' };
  window.TaskMint = { load, getOwned, openPack, getPackInfo, getAvatar, setAvatar, initAvatar, toast, resetDemo, IMG, worldIcon, initTheme, RARITY };
})();

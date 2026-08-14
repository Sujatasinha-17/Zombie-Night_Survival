# 🧟 Zombie Night Survival

Modular HTML + CSS + Vanilla JS zombie survival shooter. 100% free stack — no paid APIs, no external assets (audio is synthesized via WebAudio, graphics are canvas-drawn). Works fully offline once loaded, and runs entirely client-side (no backend required by default).

```
zombie-night-survival/
├── index.html
├── css/style.css
└── js/
    ├── storage.js       # localStorage: high score, coins, unlocks, settings
    ├── audio.js         # synthesized SFX + ambient (WebAudio)
    ├── particles.js      map.js         weapon.js       bullet.js
    ├── player.js          zombie.js      powerups.js     coins.js
    ├── score.js            waves.js       collision.js
    ├── controls.js         mobileControls.js
    ├── ui.js
    ├── game.js           # main loop — wires everything together
    └── main.js           # entry point — button wiring
```

---

## 1. Run it locally

### Option A — just double-click (fastest)
Open `index.html` directly in Chrome/Firefox/Edge. Since the game only uses `<script src="js/...">` tags (no `fetch`/modules that need a server), it works fine straight from `file://`.

### Option B — local server (recommended, avoids any browser quirks)
Pick whichever you already have installed:

```bash
# Python 3 (built into most systems)
cd zombie-night-survival
python3 -m http.server 8000
# open http://localhost:8000

# Node.js (no install needed)
npx serve zombie-night-survival
# or
npx http-server zombie-night-survival -p 8000

# VS Code
# Install the "Live Server" extension → right-click index.html → "Open with Live Server"
```

Then open the printed `localhost` URL on desktop, or on your phone via your computer's LAN IP (e.g. `http://192.168.1.5:8000`) to test the mobile touch controls on a real device.

---

## 2. Deploy it live (all free, no credit card)

Any static host works since there's no build step and no backend. Pick one:

### GitHub Pages (most common, free forever)
```bash
cd zombie-night-survival
git init
git add .
git commit -m "Zombie Night Survival"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
Then: repo → **Settings → Pages → Source: `main` branch, `/ (root)`** → Save.
Your game goes live at `https://<your-username>.github.io/<repo-name>/`.

### Netlify (easiest — drag & drop, no git needed)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag the whole `zombie-night-survival` folder onto the page
3. Done — you get a live URL instantly (e.g. `random-name.netlify.app`), and can rename it or attach a custom domain for free.

### Vercel
```bash
npm i -g vercel
cd zombie-night-survival
vercel
```
Follow the prompts (no config needed, it auto-detects a static site).

### Cloudflare Pages
Connect your GitHub repo at [pages.cloudflare.com](https://pages.cloudflare.com) → Build command: *(leave empty)* → Output directory: `/` → Deploy.

All four are free for personal projects, give you HTTPS automatically, and support custom domains at no cost.

---

## 3. Connecting a backend (optional)

**By default this game needs no backend at all** — high score, coins, and unlocks are saved with `localStorage` in `js/storage.js`, per-browser/per-device. That's why it works on GitHub Pages/Netlify with zero setup.

You'd only need a backend if you want something `localStorage` can't do, e.g.:
- A **global leaderboard** (everyone's high scores, not just yours)
- **Cross-device sync** (progress follows your account, not just one browser)
- User accounts / login

### Recommended free backends
Both have generous free tiers and need no server you manage:

| Service | Good for | Free tier |
|---|---|---|
| **[Firebase](https://firebase.google.com)** (Firestore + free Hosting) | quick leaderboard, realtime | Spark plan — free |
| **[Supabase](https://supabase.com)** (Postgres + REST API) | leaderboard, relational data | Free tier |

### How to wire one in
Everything reads/writes go through `js/storage.js` today. To add a backend, extend it with async network calls alongside the existing local calls, so the game still works offline and just syncs when online. Example using Firebase Firestore:

```html
<!-- add to index.html, before storage.js -->
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore-compat.js"></script>
<script>
  firebase.initializeApp({
    apiKey: "YOUR_KEY", authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT",
  });
  const db = firebase.firestore();
</script>
```

```js
// add near the bottom of js/storage.js
ZNS.storage.submitScoreOnline = async function (name, score) {
  try {
    await db.collection('leaderboard').add({
      name, score, ts: Date.now(),
    });
  } catch (e) { console.warn('offline or backend unreachable', e); }
};

ZNS.storage.fetchLeaderboard = async function (limit = 10) {
  const snap = await db.collection('leaderboard')
    .orderBy('score', 'desc').limit(limit).get();
  return snap.docs.map(d => d.data());
};
```

Then call `ZNS.storage.submitScoreOnline(...)` inside `game.js` → `triggerGameOver()`, right after `ZNS.score.commitIfHighScore()`, and render `fetchLeaderboard()` results in a new leaderboard screen (add a `screen-leaderboard` section in `index.html` + a render function in `ui.js`, same pattern as the existing screens).

**Security note:** if you do this, set Firestore/Supabase security rules so clients can only *insert* a score row (not edit/delete others') and validate score ranges server-side (a Cloud Function or Supabase Edge Function) if you care about people faking scores from devtools — for a casual project, open insert-only rules are usually fine.

### Keeping API keys out of git
Never commit real API keys to a public repo. For a static site, either:
- use Firebase's public web config (it's meant to be public — access control happens via security rules, not secrecy), or
- put the key in a `config.js` file that's git-ignored, and load it as `<script src="js/config.js"></script>` before `main.js`.

---

## Tuning the game
All balance numbers live at the top of their module — no need to hunt through logic:
- Weapon stats → `js/weapon.js` (`WEAPONS` array)
- Character stats → `js/player.js` (`CHARACTERS` array)
- Zombie types/scaling → `js/zombie.js` (`TYPES`, `pickType`, `spawnAtEdge`)
- Wave pacing → `js/waves.js` (`zombiesForWave`, `spawnInterval`)
- Power-up spawn rate → `js/powerups.js` (`trySpawn`)

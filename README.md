# Fitness Tracker (Offline)

Personal fitness tracking app built with React Native + Expo. Single-user, offline-first — no login, no backend, no cloud sync.

## Live web app (always online)

**https://fitness-tracker-ashen-two.vercel.app**

Hosted on Vercel — no local server needed. Open this link anytime in your browser.

Auto-redeploys when you push to GitHub (after connecting repo in Vercel dashboard).

### Connect GitHub (one-time setup)

1. Create a repo and push:
   ```bash
   gh auth login
   gh repo create fitness-tracker --public --source=. --remote=origin --push
   ```
   Or create a repo manually on github.com, then:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/fitness-tracker.git
   git push -u origin main
   ```

2. Link to Vercel for auto-deploys:
   - Go to [vercel.com/dashboard](https://vercel.com/dashboard) → **fitness-tracker** project
   - **Settings** → **Git** → **Connect Git Repository**
   - Select your GitHub repo → every `git push` redeploys automatically

### Manual redeploy (without GitHub)

```bash
npm run build:web
npx vercel --prod --yes
```

---

## Quick start (local dev)

```bash
npm install
cp .env.example .env   # optional: set ANTHROPIC_API_KEY for mobile photo food estimates
```

## Run on web (browser)

```bash
npm run web
```

Open: **http://localhost:8090**

Web includes Dashboard, saved meals, manual entry, food database search, water, weight, workouts, progress, insights, settings, and profile setup. Barcode and photo scanning are **mobile-only** and hidden on web.

## Run on mobile (Expo Go)

```bash
npm run mobile
```

Or:

```bash
npm start
```

1. Install **Expo Go** on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
2. Scan the **QR code** printed in the terminal
3. Phone and computer must be on the same Wi‑Fi network

### Connection issues?

If the QR code fails to connect (firewall, VPN, different network), use tunnel mode:

```bash
npx expo start --tunnel --port 8090 --clear
```

Tunnel is slower but works across networks.

## Environment

Photo food AI (mobile only) requires an Anthropic API key:

```env
ANTHROPIC_API_KEY=your_key_here
```

All other features work fully offline without this key.

## First launch

On first open, you'll see **Profile Setup**:

1. Enter age, gender, height, weight, training days, activity level, and goal
2. Activity level is suggested from training days but can be overridden
3. Review calculated calorie/macro targets (editable before saving)
4. Confirm to save profile + goals, then enter the app

Re-run setup anytime via **Settings → Edit Profile & Recalculate Targets**.

## Dev commands

| Command | Purpose | Address |
|---------|---------|---------|
| `npm run web` | Browser preview | http://localhost:8090 |
| `npm run mobile` | Expo Go (QR code) | Scan QR in terminal |
| `npm start` | Same as mobile | Port 8090 |
| `npx expo start --tunnel` | Mobile via tunnel | When LAN fails |

## Platform differences

| Feature | Mobile | Web |
|---------|--------|-----|
| Saved meals, manual entry, search | ✅ | ✅ |
| Barcode scanner | ✅ | Hidden |
| Photo AI estimate | ✅ | Hidden |
| Dashboard, workouts, progress | ✅ | ✅ |

Same codebase and SQLite data layer; native-only UI is conditionally hidden on web.

## Project structure

```
src/
  db/           SQLite schema + repository
  screens/      UI screens
  utils/        TDEE calc, insights, platform helpers
  services/     Open Food Facts + Anthropic APIs
  navigation/   App navigator + routing
```

## Build for production

```bash
npx eas build --platform android   # APK/AAB
npx expo export --platform web     # Static web export
```

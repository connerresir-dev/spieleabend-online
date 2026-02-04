# 🚀 START HIER - 3 Schritte zum Spielen!

## Schritt 1: Datenbank erstellen (5 Minuten)

Gehe zu **https://planetscale.com**

1. Klick auf "Sign Up" (oben rechts)
2. Melde dich an (mit GitHub oder Email)
3. Klick auf "Create a database"
4. Name: `spieleabend`
5. Klick "Create database"
6. Warte bis es fertig ist
7. Klick auf "Connections" (oben)
8. Klick auf "New password"
9. Kopiere die "Connection string" (die lange URL)
   - Sieht so aus: `mysql://xxx:xxx@xxx.mysql.planetscale.com/spieleabend?sslaccept=strict`

**Speichere diese URL! Du brauchst sie gleich.**

---

## Schritt 2: Render.com öffnen

Gehe zu **https://render.com/deploy?repo=https://github.com/Connerresir/spieleabend-online**

Oder:
1. Gehe zu https://render.com
2. Klick auf "New +" (oben rechts)
3. Wähle "Web Service"
4. Klick auf "Deploy an existing repository"
5. Suche nach: `Connerresir/spieleabend-online`
6. Klick "Connect"

---

## Schritt 3: Daten eingeben und deployen

Du siehst jetzt ein Formular. Fülle es aus:

### Oben (einfach):
- **Name**: `spieleabend-online` (oder was du willst)
- **Branch**: `main`
- **Build Command**: `pnpm install && pnpm build`
- **Start Command**: `pnpm start`

### Unten - Environment Variables (wichtig!):

Klick auf "Environment" und gib diese Werte ein:

| Variable | Wert |
|----------|------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | **Die URL von PlanetScale (von oben!)** |
| `JWT_SECRET` | `super-secret-key-123456789012345` |
| `VITE_APP_ID` | `test-app-id` |
| `OAUTH_SERVER_URL` | `https://api.manus.im` |
| `VITE_OAUTH_PORTAL_URL` | `https://portal.manus.im` |
| `BUILT_IN_FORGE_API_URL` | `https://api.manus.im` |
| `BUILT_IN_FORGE_API_KEY` | `test-key` |
| `VITE_FRONTEND_FORGE_API_KEY` | `test-key` |
| `VITE_FRONTEND_FORGE_API_URL` | `https://api.manus.im` |
| `OWNER_NAME` | Dein Name |
| `OWNER_OPEN_ID` | `test-user-id` |

**Wichtig:** 
- `DATABASE_URL` = Die lange URL von PlanetScale
- Alles andere kannst du so lassen (außer OWNER_NAME)

### Klick "Create Web Service"

Warte 3-5 Minuten... und fertig! 🎉

Du siehst dann: "Your service is live"

Klick auf die URL und spielen Sie! 🎲

---

## ❓ Fragen?

**"Was ist DATABASE_URL?"**
→ Die Connection-String von PlanetScale (die lange URL)

**"Kann ich andere Werte nehmen?"**
→ Ja, aber DATABASE_URL MUSS von PlanetScale sein

**"Warum dauert es so lange?"**
→ Render.com baut die App (3-5 Min ist normal)

**"Wo sehe ich meine App?"**
→ Nach dem Deploy siehst du eine URL wie `spieleabend-online.onrender.com`

---

**Das war's! Viel Spaß! 🎉**

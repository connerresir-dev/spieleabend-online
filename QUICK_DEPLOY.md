# 🚀 Ein-Klick Deployment auf Render.com

## Das ist alles, was du tun musst:

### 1️⃣ Klicke auf den Deploy-Button:

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Connerresir/spieleabend-online)

### 2️⃣ Gib deine Daten ein:

Render.com wird dich um diese Informationen fragen:

| Was | Wo bekommst du das? |
|-----|-------------------|
| **DATABASE_URL** | Von PlanetScale (planetscale.com) oder Railway (railway.app) |
| **JWT_SECRET** | Generiert automatisch - einfach lassen |
| **VITE_APP_ID** | Deine Manus App ID |
| **BUILT_IN_FORGE_API_KEY** | Dein Manus API Key |
| **VITE_FRONTEND_FORGE_API_KEY** | Dein Manus Frontend Key |
| **OWNER_NAME** | Dein Name |
| **OWNER_OPEN_ID** | Deine Manus Open ID |

### 3️⃣ Klick "Deploy" - Fertig! 🎉

Das war's! Die App läuft dann auf `spieleabend-online.onrender.com`

---

## 📚 Datenbank schnell erstellen:

### Option 1: PlanetScale (kostenlos, empfohlen)
1. Gehe zu https://planetscale.com
2. Erstelle einen kostenlosen Account
3. Erstelle eine neue Datenbank namens `spieleabend`
4. Gehe zu "Connections"
5. Kopiere die "MySQL Connection String"
6. Einfügen in `DATABASE_URL` bei Render.com

### Option 2: Railway (kostenlos mit Credits)
1. Gehe zu https://railway.app
2. Erstelle einen Account
3. Erstelle eine neue MySQL-Datenbank
4. Kopiere die Connection-String
5. Einfügen in `DATABASE_URL` bei Render.com

---

## ❓ Fragen?

- **Wo finde ich meine Manus App ID?** → In deinem Manus Dashboard unter Settings
- **Was ist OWNER_OPEN_ID?** → Deine eindeutige Benutzer-ID in Manus
- **Kann ich den Free Tier nutzen?** → Ja! Die App wird nach 15 Min Inaktivität pausiert, aber das ist ok zum Testen

---

**Viel Spaß mit Spieleabend Online! 🎲**

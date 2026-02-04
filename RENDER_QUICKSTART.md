# 🚀 Render.com Deployment - Quick Start

Folgen Sie diesen Schritten, um die App auf Render.com zu deployen. Es dauert nur 5 Minuten!

## Schritt 1: Render.com Account erstellen (falls noch nicht vorhanden)

1. Gehen Sie zu https://render.com
2. Klicken Sie auf **"Sign Up"**
3. Melden Sie sich mit GitHub an (empfohlen)

## Schritt 2: Neuen Web Service erstellen

1. Klicken Sie auf das **"+"** Icon oder **"New +"** Button
2. Wählen Sie **"Web Service"**
3. Verbinden Sie Ihr GitHub-Konto (falls noch nicht verbunden)
4. Suchen Sie nach dem Repository: **`Connerresir/spieleabend-online`**
5. Klicken Sie auf **"Connect"**

## Schritt 3: Konfiguration eingeben

Geben Sie folgende Einstellungen ein:

| Feld | Wert |
|------|------|
| **Name** | `spieleabend-online` |
| **Environment** | `Node` |
| **Region** | `Frankfurt (eu-central-1)` oder Ihre Nähe |
| **Branch** | `main` |
| **Build Command** | `pnpm install && pnpm build` |
| **Start Command** | `pnpm start` |
| **Instance Type** | `Free` |

## Schritt 4: Umgebungsvariablen hinzufügen

Klicken Sie auf **"Environment"** und fügen Sie diese Variablen hinzu:

### Erforderliche Variablen:

```
NODE_ENV=production
DATABASE_URL=mysql://username:password@host:3306/database_name
JWT_SECRET=your-random-secret-key-min-32-chars
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your_api_key
VITE_FRONTEND_FORGE_API_KEY=your_frontend_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
OWNER_NAME=Your Name
OWNER_OPEN_ID=your_open_id
```

### Datenbank-URL generieren:

Sie benötigen eine MySQL-Datenbank. Optionen:

**Option A: PlanetScale (kostenlos, empfohlen)**
1. Gehen Sie zu https://planetscale.com
2. Erstellen Sie einen kostenlosen Account
3. Erstellen Sie eine neue Datenbank namens `spieleabend`
4. Kopieren Sie die Connection-String in `DATABASE_URL`

**Option B: Render MySQL (kostenpflichtig)**
1. In Render.com: Klicken Sie auf **"New +"** → **"MySQL"**
2. Geben Sie einen Namen ein
3. Kopieren Sie die Connection-String in `DATABASE_URL`

**Option C: Railway (kostenlos mit Credits)**
1. Gehen Sie zu https://railway.app
2. Erstellen Sie einen Account
3. Erstellen Sie eine MySQL-Datenbank
4. Kopieren Sie die Connection-String

## Schritt 5: Deploy starten

1. Klicken Sie auf **"Create Web Service"**
2. Warten Sie, bis der Build abgeschlossen ist (ca. 3-5 Minuten)
3. Sie sehen eine Meldung: **"Your service is live"**
4. Klicken Sie auf die generierte URL (z.B. `spieleabend-online.onrender.com`)

## Schritt 6: Erste Nutzung

1. Öffnen Sie die URL in Ihrem Browser
2. Melden Sie sich mit Ihrem Manus-Account an
3. Erstellen Sie einen Raum und laden Sie Freunde ein!

## Troubleshooting

### Build schlägt fehl
- Überprüfen Sie die **"Logs"** für Fehlermeldungen
- Stellen Sie sicher, dass alle Umgebungsvariablen gesetzt sind
- Versuchen Sie einen manuellen Rebuild: Klicken Sie auf **"Manual Deploy"**

### App startet nicht
- Überprüfen Sie die **"Runtime Logs"**
- Überprüfen Sie die Datenbank-Verbindung
- Stellen Sie sicher, dass `DATABASE_URL` korrekt ist

### WebSocket-Fehler
- Render unterstützt WebSockets nativ
- Überprüfen Sie die Browser-Konsole auf Fehler
- Versuchen Sie einen Hard-Refresh (Ctrl+Shift+R)

### Datenbank-Fehler
- Stellen Sie sicher, dass die Datenbank-URL korrekt ist
- Überprüfen Sie, dass die Datenbank erreichbar ist
- Führen Sie die Migrationen manuell aus (falls nötig)

## Kosten

- **Free Tier**: $0/Monat (mit Einschränkungen)
  - App wird nach 15 Minuten Inaktivität pausiert
  - Perfekt zum Testen
  
- **Starter Plan**: $7/Monat
  - Immer aktiv
  - Empfohlen für regelmäßiges Spielen

## Weitere Hilfe

- [Render Dokumentation](https://render.com/docs)
- [Node.js Deployment](https://render.com/docs/deploy-node-express-app)
- [MySQL Datenbank](https://render.com/docs/mysql)

---

**Viel Erfolg beim Deployment! 🎉**

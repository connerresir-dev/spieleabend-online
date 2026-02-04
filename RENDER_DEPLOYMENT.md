# Deployment auf Render.com

Diese Anleitung zeigt, wie Sie die Spieleabend Online App auf Render.com deployen.

## Vorbereitung

1. **GitHub Repository**
   - Stellen Sie sicher, dass das Projekt auf GitHub unter `Connerresir/spieleabend-online` verfügbar ist
   - Das Repository sollte öffentlich sein oder Sie müssen einen Deploy-Token erstellen

2. **Render.com Account**
   - Erstellen Sie einen kostenlosen Account auf [render.com](https://render.com)
   - Verbinden Sie Ihren GitHub Account mit Render

## Schritt-für-Schritt Deployment

### 1. Neue Web Service erstellen

1. Gehen Sie zu [Render Dashboard](https://dashboard.render.com)
2. Klicken Sie auf **"New +"** → **"Web Service"**
3. Wählen Sie **"Deploy an existing repository"**
4. Suchen Sie nach `Connerresir/spieleabend-online` und verbinden Sie es

### 2. Konfiguration

Geben Sie folgende Einstellungen ein:

| Feld | Wert |
|------|------|
| **Name** | spieleabend-online |
| **Environment** | Node |
| **Region** | Frankfurt (eu-central-1) |
| **Branch** | main |
| **Build Command** | `pnpm install && pnpm build` |
| **Start Command** | `pnpm start` |

### 3. Umgebungsvariablen

Klicken Sie auf **"Environment"** und fügen Sie folgende Variablen hinzu:

```
DATABASE_URL=your_database_url_here
JWT_SECRET=your_jwt_secret_here
VITE_APP_ID=your_app_id_here
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your_api_key_here
VITE_FRONTEND_FORGE_API_KEY=your_frontend_key_here
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
OWNER_NAME=your_name
OWNER_OPEN_ID=your_open_id
NODE_ENV=production
```

**Wichtig:** Ersetzen Sie die Platzhalter mit Ihren echten Werten!

### 4. Datenbank

Sie benötigen eine MySQL-Datenbank. Optionen:

- **Render MySQL** (kostenpflichtig)
- **PlanetScale** (kostenlos, MySQL-kompatibel)
- **Railway** (kostenlos mit Credits)

Nach der Datenbank-Erstellung:
1. Kopieren Sie die Connection-String in `DATABASE_URL`
2. Die Migrationen werden automatisch beim Start ausgeführt

### 5. Deploy starten

1. Klicken Sie auf **"Create Web Service"**
2. Render startet automatisch den Build-Prozess
3. Warten Sie auf die Meldung **"Your service is live"**

## Nach dem Deployment

### Domain einrichten

1. Render gibt Ihnen automatisch eine Domain wie `spieleabend-online.onrender.com`
2. Sie können eine Custom Domain hinzufügen:
   - Gehen Sie zu **Settings** → **Custom Domain**
   - Folgen Sie den DNS-Anweisungen

### Logs überwachen

- Gehen Sie zu **Logs** um Fehler zu sehen
- Bei Problemen überprüfen Sie die Umgebungsvariablen

### Automatische Redeployments

- Jeder Push zu `main` triggert automatisch ein neues Deployment
- Sie können dies in **Settings** → **Auto-Deploy** konfigurieren

## Troubleshooting

### Build schlägt fehl
- Überprüfen Sie die Build-Logs
- Stellen Sie sicher, dass alle Dependencies installiert sind: `pnpm install`

### App startet nicht
- Überprüfen Sie alle Umgebungsvariablen
- Überprüfen Sie die Datenbank-Verbindung
- Schauen Sie sich die Runtime-Logs an

### WebSocket-Fehler
- Render unterstützt WebSockets nativ
- Stellen Sie sicher, dass Socket.IO korrekt konfiguriert ist

## Kosten

- **Free Tier**: $0/Monat (mit Einschränkungen)
- **Starter Plan**: $7/Monat pro Service
- **Standard Plan**: $12/Monat pro Service

Die App sollte im Free Tier laufen, wird aber nach 15 Minuten Inaktivität pausiert.

## Weitere Ressourcen

- [Render Dokumentation](https://render.com/docs)
- [Node.js Deployment Guide](https://render.com/docs/deploy-node-express-app)
- [MySQL Datenbank](https://render.com/docs/mysql)

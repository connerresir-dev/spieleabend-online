# 📋 Deployment-Anleitung für Spieleabend Online

## ✅ Was bereits fertig ist:

- ✅ Vollständige Multiplayer-Kartenspiel-Plattform
- ✅ Alle 5 Spiele implementiert (Bullshit, Schwimmen, Blackjack, Poker, UNO)
- ✅ Echtzeit-Multiplayer über WebSockets
- ✅ GitHub Repository vorbereitet
- ✅ Render.com Konfiguration fertig

## 🚀 Was Sie jetzt tun müssen:

### 1. GitHub Repository zu Render.com hinzufügen

**Wichtig:** Das Repository muss zuerst auf GitHub sein!

Falls das Repository noch nicht auf GitHub ist:
- Gehen Sie zur **Manus Management UI** (rechts oben im Dashboard)
- Klicken Sie auf **Settings** → **GitHub**
- Klicken Sie auf **"Export to GitHub"**
- Geben Sie ein:
  - Owner: `Connerresir`
  - Repository: `spieleabend-online`
- Warten Sie bis der Export abgeschlossen ist

### 2. Render.com Setup (5 Minuten)

Folgen Sie dieser Anleitung: **[RENDER_QUICKSTART.md](./RENDER_QUICKSTART.md)**

Kurz zusammengefasst:
1. Gehen Sie zu https://render.com
2. Klicken Sie **"New Web Service"**
3. Verbinden Sie GitHub-Repository `Connerresir/spieleabend-online`
4. Geben Sie die Konfiguration ein (siehe RENDER_QUICKSTART.md)
5. Klicken Sie **"Create Web Service"**
6. Warten Sie 3-5 Minuten
7. Fertig! 🎉

## 📚 Wichtige Dateien:

- **[RENDER_QUICKSTART.md](./RENDER_QUICKSTART.md)** - Schritt-für-Schritt Anleitung für Render.com
- **[RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md)** - Detaillierte Deployment-Dokumentation
- **[README.md](./README.md)** - Projekt-Übersicht und Entwicklungs-Anleitung
- **[render.yaml](./render.yaml)** - Render.com Konfigurationsdatei
- **[.env.example](./.env.example)** - Umgebungsvariablen-Template

## 🔑 Umgebungsvariablen

Sie benötigen folgende Werte (siehe RENDER_QUICKSTART.md für Details):

```
DATABASE_URL          # MySQL Connection String
JWT_SECRET            # Zufälliger Secret Key
VITE_APP_ID           # Ihre Manus App ID
OAUTH_SERVER_URL      # https://api.manus.im
VITE_OAUTH_PORTAL_URL # https://portal.manus.im
BUILT_IN_FORGE_API_KEY
VITE_FRONTEND_FORGE_API_KEY
OWNER_NAME
OWNER_OPEN_ID
```

## 🗄️ Datenbank

Sie benötigen eine MySQL-Datenbank. Optionen:

- **PlanetScale** (kostenlos) - https://planetscale.com
- **Railway** (kostenlos mit Credits) - https://railway.app
- **Render MySQL** (kostenpflichtig) - https://render.com

## 🎮 Nach dem Deployment

1. Öffnen Sie die Render.com URL
2. Melden Sie sich an
3. Erstellen Sie einen Raum
4. Laden Sie Freunde mit dem Raumcode ein
5. Spielen Sie! 🎉

## ❓ Probleme?

Siehe **[RENDER_QUICKSTART.md](./RENDER_QUICKSTART.md)** → **Troubleshooting**

## 📞 Support

- Render.com Docs: https://render.com/docs
- GitHub Issues: https://github.com/Connerresir/spieleabend-online/issues

---

**Viel Spaß mit Spieleabend Online! 🎲**

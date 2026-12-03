# Inventarverwaltung-App (Full-Stack CRUD & Dashboard)

Eine Full-Stack-Webanwendung zur zentralen Verwaltung von **Unternehmen (Companies)**, **Produkten (Products)** und **Benutzern (Users)** – inklusive rollenbasierter Zugriffskontrolle und einem interaktiven Analytics-Dashboard.

---

## Über das Projekt

Dieses Projekt wurde entwickelt, um typische Geschäftsprozesse in einer modernen Full-Stack-Architektur abzubilden. Im Fokus standen eine saubere Trennung zwischen Frontend und Backend, sichere Authentifizierung über JWT mit Rollenberechtigungen sowie eine konsistente, datengetriebene Benutzeroberfläche.

### Kernfunktionen
- **Dashboard & Visualisierung:** Übersicht über den aktuellen Datenbestand mit einem interaktiven Kreisdiagramm (Recharts) sowie einer scrollbaren Inventar-Tabelle mit Sticky-Header und Preisformatierung.
- **Vollständige CRUD-Verwaltung:** Anlegen, Anzeigen, Bearbeiten und Löschen von Firmen, Produkten (verknüpft mit Unternehmen) und Benutzern.
- **Authentifizierung & Rollenmodell:** JWT-basierte Anmeldung (HttpOnly-Cookies) und Absicherung von Endpunkten über Custom Guards (`RolesGuard`) für verschiedene Benutzerrollen (`ADMIN`, `STAFF`).
- **Datenbank-Seeding:** Automatisierte Befüllung der PostgreSQL-Datenbank mit realistischen Testdatensätzen über Prisma.
- **Einheitliches UI/UX-Design:** Konsistentes Tabellen- und Formular-Layout über alle Ansichten hinweg durch modulare CSS-Architektur.

---

## Tech Stack

**Frontend**
- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** CSS Modules (`dashboard.module.css`, `crud.module.css`)
- **Datenvisualisierung:** Recharts

**Backend & Datenbank**
- **Framework:** NestJS, TypeScript
- **ORM & Datenbank:** Prisma ORM, PostgreSQL
- **Security:** JWT Authentication, Role-Based Access Control (RBAC)

**Tooling**
- **Monorepo-Scripts:** `concurrently` zum parallelen Starten von Frontend und Backend

---

## Einblicke & Server-Betrieb

### Dashboard & Inventar-Tabelle
![Dashboard mit Statistik und scrollbarer Inventar-Tabelle](docs/screenshots/dashboard.png)

### CRUD-Verwaltung (`Products` / `Companies` / `Users`)
![Produktverwaltung mit einheitlichem Tabellen-Layout](docs/screenshots/products.png)

### Lokaler Serverstart (NestJS & Next.js)
![Laufende Entwicklungsserver für Backend und Frontend](docs/screenshots/server-running.png)

---

## Projektstruktur

```text
├── backend/                # NestJS API, Auth-Logik, Guards & Prisma
│   ├── prisma/
│   │   ├── schema.prisma   # Datenbankmodell (User, Company, Product)
│   │   └── seed.ts         # Seeding-Skript für Testdaten
│   └── src/                # Module, Controller, Services & Auth
├── frontend/               # Next.js Client (Dashboard & CRUD-Seiten)
│   └── src/app/
│       ├── dashboard/      # Statistik-Übersicht & Inventar-Tabelle
│       ├── company/        # Firmenverwaltung
│       ├── product/        # Produktverwaltung
│       └── user/           # Benutzerverwaltung
└── package.json            # Root-Skripte für Installation & parallelen Start
```

---

## Nutzung der Anwendung

1. **Login & Rollenberechtigungen:** Nach dem Start der Anwendung melden Sie sich über den Login-Bereich an. Je nach hinterlegter Rolle (`ADMIN` oder `STAFF`) steuert die Anwendung über JWT und `RolesGuard`, welche Aktionen und Verwaltungsbereiche freigeschaltet sind.
2. **Dashboard auswerten:** Auf `/dashboard` sehen Sie die Bestandsverteilung über *Companies*, *Users* und *Products* im Kreisdiagramm sowie darunter die scrollbare Inventar-Tabelle mit zugehöriger Firma, formatiertem Preis und Datum.
3. **Unternehmen & Produkte verwalten:** Unter `/company` und `/product` lassen sich neue Einträge anlegen, bestehende Datensätze bearbeiten oder löschen. Produkte sind dabei direkt einer Firma zugeordnet.
4. **Benutzer verwalten:** Unter `/user` können Benutzerkonten und Rollen verwaltet werden (z. B. über die angelegten Seed-Konten wie `user2@example.local` oder `user4@example.local`).

---

## Installation & Starten (Lokal)

### Voraussetzungen
- **Node.js** (v18 oder neuer)
- **PostgreSQL** (lokal installiert oder via Docker)

### 1. Repository klonen & Abhängigkeiten installieren
```bash
git clone https://github.com/DrawingPictures/Inventarverwaltung-App.git
cd Inventarverwaltung App
npm run install:all
```

### 2. Umgebungsvariablen konfigurieren

Lege eine `.env`-Datei im `backend/`-Ordner an:
```env
DATABASE_URL="postgresql://USER:PASSWORT@localhost:5432/DEINE_DATENBANK?schema=public"
JWT_SECRET="dein_geheimer_jwt_schluessel"
PORT=3001
```

Lege optional eine `.env.local`-Datei im `frontend/`-Ordner an:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 3. Datenbank einrichten & Testdaten generieren
```bash
cd backend
npx prisma migrate dev
npx ts-node prisma/seed.ts
cd ..
```

### 4. Frontend & Backend gemeinsam starten
Aus dem Hauptverzeichnis heraus starten beide Server gleichzeitig:
```bash
npm run dev
```
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:3001`

*(Alternativ lassen sich die Server auch einzeln über `npm run dev:frontend` und `npm run dev:backend` starten.)*

---

## Hinweise für Recruiter & Tester
- Nach dem Ausführen des Seed-Skripts stehen direkt über 30 Datensätze pro Entität (`Users`, `Companies`, `Products`) bereit, sodass Diagramme, Scroll-Verhalten und CRUD-Operationen unmittelbar getestet werden können.
- Über `npx prisma studio` im `backend/`-Ordner lässt sich der Datenbankzustand jederzeit visuell einsehen.

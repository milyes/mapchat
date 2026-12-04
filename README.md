# MapChat — Assistant Géospatial & Carte Interactive (Algérie • Bilingue FR / عربي)

Dépôt officiel : **`milyes/mapchat-`**

**MapChat** est une application web full-stack d'intelligence spatiale combinant **Google Maps Platform**, **Gemini Search Grounding** et des **données météorologiques en temps réel**, conçue avec une expertise dédiée aux **wilayas et sites patrimoniaux d'Algérie** ainsi qu'aux destinations internationales, dans une interface bilingue **Français / Arabe (`FR | عربي`)** avec support RTL complet.

---

## Fonctionnalités principales

- **Google Maps Platform & Repli Automatique :**
  - Détection automatique de la clé API injectée par Google AI Studio (`GOOGLE_MAPS_API_KEY` / `VITE_GOOGLE_MAPS_API_KEY`) dès l'activation de *« Essayer sans frais »* ou via `.env`.
  - Marqueurs avancés (`AdvancedMarker`), tracé d'itinéraires (`Polyline`), géolocalisation et fiches `InfoWindow` dynamiques en français ou en arabe.
  - Bascule automatique vers la **carte interactive simulée** en dernier recours si aucune clé Maps n'est configurée ou en cas de dépassement de quota (`OverQuotaMapError`).
- **Navigation rapide entre les Wilayas d'Algérie :**
  - Recentrage fluide et immédiat sur **Alger, Oran, Constantine, Annaba, Tlemcen, Tipaza, Ghardaïa et Batna**, ainsi que Béjaïa, Djanet et des villes internationales.
  - Sites algériens emblématiques préchargés (Casbah d'Alger, Maqam Echahid, Jardin d'Essai, Notre-Dame d'Afrique, Pont Sidi M'Cid, Palais Ahmed Bey, Fort Santa Cruz, Tipasa, Timgad, El Mechouar).
- **Assistant IA Géospatial Bilingue (`FR` / `عربي` RTL) :**
  - Quatre rôles spécialisés : *Guide Local & Patrimoine*, *Architecte d'Itinéraires*, *Navigateur & Transports*, *Gastronomie & Cafés*.
  - Synchronisation directe des lieux et itinéraires générés par Gemini (`json:places`, `json:route`) avec la caméra et les marqueurs de la carte.
- **Météo en direct sur la carte :**
  - Conditions météorologiques actuelles (température, ressenti, humidité, vent, icône dynamique) pour tout lieu sélectionné ou pour le centre de la carte (`/api/weather` via Google Maps Weather API avec repli Open-Meteo).
- **Contrôle d'accès & Intégrité :**
  - Écran de verrouillage par code d'accès (`APP_PASSCODE=1776`, vérifié côté serveur via `POST /api/verify-passcode`).
  - Vérification cryptographique SHA-256 et téléchargement du certificat officiel (`GET /api/verify-certificate`).

---

## Licence & Certification Souveraine

Ce projet intègre le certificat officiel et les métadonnées du noyau cognitif :

- **Licence :** `LICENSE NETSECUREPRO.CA`
- **Noyau & Moteur :** `GEMINI CORE V7 PRO FINAL` (`GEMINI CORE 2.6 PRO` — `v2.6.0` • Doctrine `IA22_LOGIC`)
- **Signature IA :** `IA_LOGIC_SIGNATURE: ZOUBIROU-IA-2025` (`SIGN_LOGIC` / `z-h202.ia`)
- **Auteur officiel :** Zoubirou Mohammed Ilyes — [ORCID `0009-0007-7571-3178`](https://orcid.org/0009-0007-7571-3178) • `milyes@netsecurepro.ca`
- **Politique :** `local-first` • `ia22.sandbox.secure.v3`

Les fichiers de certification complets sont disponibles dans `public/assets/aistudio/` et accessibles depuis le badge **NETSECUREPRO.CA** dans l'en-tête de l'application.

---

## Stack Technique

- **Frontend :** React 19, TypeScript, Vite 6, Tailwind CSS v4, `@vis.gl/react-google-maps`, `lucide-react`, `react-markdown`
- **Backend :** Node.js, Express (`server.ts`), `@google/genai`, `dotenv`, `tsx`

---

## Installation & Configuration Locale

### 1. Cloner le dépôt
```bash
git clone https://github.com/milyes/mapchat-.git
cd mapchat-
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configurer les variables d'environnement
Copiez `.env.example` vers `.env` :
```bash
cp .env.example .env
```

Renseignez les variables dans `.env` (ne commitez jamais ce fichier) :
- `GEMINI_API_KEY` : votre clé API Google Gemini (`AIza...`).
- `VITE_GOOGLE_MAPS_API_KEY` ou `GOOGLE_MAPS_API_KEY` : votre clé Google Maps Platform (`AIza...`, optionnelle — mode simulation actif par défaut en son absence).
- `APP_PASSCODE` : code de déverrouillage de l'interface (par défaut `1776`).
- `APP_URL` : URL de l'application (`http://localhost:3000` en local).

### 4. Lancer en développement
```bash
npm run dev
```
L'application démarre sur `http://localhost:3000`.

---

## Build & Déploiement Production

```bash
# Vérification TypeScript
npm run lint

# Compilation Frontend (Vite) + Bundle Backend (esbuild -> dist/server.cjs)
npm run build

# Démarrage en production
npm start
```

### Synchronisation GitHub (`milyes/mapchat-`)
```bash
git status
git add .
git commit -m "feat: finalize MapChat DZ bilingual FR/AR, Google Maps sync & NetSecurePro certification"
git push origin main
```

---

## Note sur Google Maps Platform

En production, restreignez votre clé Google Maps API par référents HTTP et par API autorisées (Maps JavaScript API, Weather API) depuis Google Cloud Console afin de sécuriser votre quota et votre facturation.

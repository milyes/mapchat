# MapChat Algérie FR/AR (`milyes/mapchat-`)

Assistant géospatial bilingue **Français / Arabe (RTL)** propulsé par **Gemini** et **Google Maps Platform** pour explorer l'Algérie, ses wilayas, ses monuments historiques, ses sites classés UNESCO, ses itinéraires et sa météo en direct.

---

## Certification & Licence Officielle

- **Licence :** `LICENSE NETSECUREPRO.CA`
- **Noyau IA :** `GEMINI CORE V7 PRO FINAL` / `GEMINI CORE 2.6 PRO`
- **Signature Logique IA :** `IA_LOGIC_SIGNATURE: ZOUBIROU-IA-2025`
- **Auteur :** Mohammed Ilyes Zoubirou
- **Dépôt :** `milyes/mapchat-`

---

## Fonctionnalités Clés

1. **Carte Interactive & 8 Wilayas d'Algérie :**
   - Centrage par défaut sur **Alger** avec navigation rapide vers **Alger, Oran, Constantine, Annaba, Tlemcen, Tipaza, Ghardaïa et Batna**.
   - Monuments historiques et sites UNESCO préchargés : *Casbah d'Alger, Maqam Echahid, Jardin d'Essai du Hamma, Notre-Dame d'Afrique, Pont Sidi M'Cid, Fort Santa Cruz, Tipasa, Timgad*.
   - Détection automatique de `GOOGLE_MAPS_API_KEY` / `VITE_GOOGLE_MAPS_API_KEY` avec repli automatique vers la carte vectorielle Algérie en cas d'absence de clé ou de quota atteint.
   - Étiquettes de marqueurs optimisées (affichées au survol ou à la sélection) pour éviter les chevauchements.

2. **Expérience Bilingue FR / عربي & Mode Sombre :**
   - Bascule instantanée **LTR (Français) / RTL (Arabe)** sur l'interface, les fiches lieux, les marqueurs et les InfoWindows.
   - Thème **Clair / Sombre** persistant.
   - 4 rôles géospatiaux spécialisés (*Guide Local & Patrimoine, Architecte d'Itinéraires, Navigateur & Transports, Gastronomie & Cafés*).
   - Météo en direct par wilaya via `/api/weather` (Open-Meteo avec repli propre).

3. **Résilience & Sécurité :**
   - Écran de verrouillage par code d'accès (`APP_PASSCODE=1776`, acceptant aussi `?passe=1776`) vérifié côté serveur (`/api/verify-passcode`).
   - Repli automatique du backend `/api/chat` en génération directe si Google Search Grounding atteint sa limite de quota, avec bouton **Réessayer la requête** côté client sur les messages en échec.
   - Routes `/api/*` (`/api/chat`, `/api/verify-passcode`, `/api/weather`, `/api/verify-certificate`, `/api/health`) déclarées strictement avant le middleware Vite avec gestionnaire catch-all 404 JSON et middleware global d'erreur JSON.
   - Mise en cache hors-ligne via `public/service-worker.js` pour l'interface et les derniers lieux consultés.

---

## Installation & Déploiement

### 1. Variables d'environnement

Copiez `.env.example` vers `.env` et renseignez vos clés :

```bash
cp .env.example .env
```

Variables disponibles :
- `GEMINI_API_KEY` : Clé API Gemini (côté serveur uniquement)
- `GOOGLE_MAPS_API_KEY` / `VITE_GOOGLE_MAPS_API_KEY` : Clé Google Maps Platform (optionnelle)
- `APP_PASSCODE` : Code d'accès serveur (par défaut `1776`)

### 2. Développement local

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:3000`.

### 3. Build & Production

```bash
npm run build
npm start
```

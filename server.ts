import express from "express";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGenAI(): GoogleGenAI {
  const rawKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
  const apiKey = rawKey.replace(/^Bearer\s+/i, "").trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set. Please configure it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

interface PlaceExtraction {
  name: string;
  lat: number;
  lng: number;
  address: string;
  category: string;
  rating?: number;
  reviewCount?: number;
  priceLevel?: string;
  hours?: string;
  highlight?: string;
  mapsUrl?: string;
  website?: string;
}

interface RouteExtraction {
  title: string;
  distance?: string;
  duration?: string;
  mode?: "WALK" | "DRIVE" | "TRANSIT" | "BICYCLE";
  waypoints: { name: string; lat: number; lng: number; stepDescription?: string }[];
  instructions?: string[];
}

function extractStructuredData(rawText: string): {
  cleanText: string;
  places: PlaceExtraction[];
  route: RouteExtraction | null;
} {
  let cleanText = rawText;
  let places: PlaceExtraction[] = [];
  let route: RouteExtraction | null = null;

  // Extract ```json:places ... ``` or ```json_places ... ``` or ```places ... ```
  const placesRegex = /```(?:json:places|json_places|places)\s*([\s\S]*?)\s*```/i;
  const placesMatch = rawText.match(placesRegex);
  if (placesMatch && placesMatch[1]) {
    try {
      const parsed = JSON.parse(placesMatch[1]);
      if (Array.isArray(parsed)) {
        places = parsed;
      } else if (parsed && Array.isArray(parsed.places)) {
        places = parsed.places;
      }
      cleanText = cleanText.replace(placesRegex, "").trim();
    } catch (err) {
      console.warn("Could not parse structured places JSON:", err);
    }
  }

  // Extract ```json:route ... ``` or ```route ... ```
  const routeRegex = /```(?:json:route|json_route|route)\s*([\s\S]*?)\s*```/i;
  const routeMatch = rawText.match(routeRegex);
  if (routeMatch && routeMatch[1]) {
    try {
      const parsedRoute = JSON.parse(routeMatch[1]);
      if (parsedRoute && typeof parsedRoute === "object") {
        route = parsedRoute;
      }
      cleanText = cleanText.replace(routeRegex, "").trim();
    } catch (err) {
      console.warn("Could not parse structured route JSON:", err);
    }
  }

  return { cleanText, places, route };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // API Config endpoint
  app.get("/api/config", (req, res) => {
    const rawKey = (
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      process.env.MAPS_API_KEY ||
      ""
    ).trim();
    // Validate that the key matches valid Google Maps API Key structure (starts with AIza and sufficient length)
    const mapsKey = rawKey.startsWith("AIza") && rawKey.length >= 25 ? rawKey : "";
    res.json({
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY || process.env.API_KEY),
      mapsKey,
      mapsKeySource: mapsKey ? "env" : "none",
      license: "LICENSE NETSECUREPRO.CA",
      engine: "GEMINI CORE V7 PRO FINAL",
      iaLogicSignature: "ZOUBIROU-IA-2025",
      exportDate: "2026-11-30T17:08:42.424Z",
      certificatePath: "/assets/aistudio/NETSECUREPRO_CA_LICENSE_766bd274.txt",
      readmePath: "/assets/aistudio/README_71db3490.md",
      metadataPath: "/assets/aistudio/METADATA_120fbe4b.json",
      certification: {
        module: {
          name: "GEMINI CORE",
          version: "2.6 PRO",
          release_tag: "2.6.0",
          namespace: "ia22.core.cockpit.gemini",
          status: "Publication Officielle Sceau Verifie",
          release_date: "2025-09-01",
          doctrine: "IA22_LOGIC",
        },
        author: {
          full_name: "Zoubirou Mohammed Ilyes",
          organization: "NetSecurePro",
          email: "milyes@netsecurepro.ca",
          orcid: "0009-0007-7571-3178",
        },
        security: {
          seal_verified: true,
          rectification_applied: true,
          sovereignty_level: "local-first",
          network_policy: "restricted",
          sandbox: "ia22.sandbox.secure.v3",
        },
        traceability: {
          protocol: "SIGN_LOGIC",
          event_schema: "z-h202.ia",
          data_standard: "ISO_DOC_COMPLIANT_V1",
        },
      },
    });
  });

  // Passcode verification endpoint
  app.post("/api/verify-passcode", (req, res) => {
    const submitted = typeof req.body?.passcode === "string" ? req.body.passcode.trim() : "";
    const expected = (process.env.APP_PASSCODE || "1776").trim();

    if (!submitted) {
      return res.status(401).json({ valid: false });
    }

    const a = Buffer.from(submitted, "utf8");
    const b = Buffer.from(expected, "utf8");
    const isValid = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!isValid) {
      return res.status(401).json({ valid: false });
    }

    return res.json({ valid: true });
  });

  // Certificate & GEMINI CORE 2.6 PRO pipeline verification endpoint
  app.get("/api/verify-certificate", async (_req, res) => {
    try {
      const certPath = path.join(process.cwd(), "public", "assets", "aistudio", "NETSECUREPRO_CA_LICENSE_766bd274.txt");
      const metaPath = path.join(process.cwd(), "public", "assets", "aistudio", "METADATA_120fbe4b.json");
      const readmePath = path.join(process.cwd(), "public", "assets", "aistudio", "README_71db3490.md");

      const [certContent, metaRaw, readmeContent] = await Promise.all([
        fs.readFile(certPath, "utf8"),
        fs.readFile(metaPath, "utf8"),
        fs.readFile(readmePath, "utf8"),
      ]);

      const sha256Certificate = crypto.createHash("sha256").update(certContent, "utf8").digest("hex");
      const sha256Metadata = crypto.createHash("sha256").update(metaRaw, "utf8").digest("hex");
      const sha256Readme = crypto.createHash("sha256").update(readmeContent, "utf8").digest("hex");

      const metaJson = JSON.parse(metaRaw);
      const hasLicense = certContent.includes("LICENSE NETSECUREPRO.CA");
      const hasKernel = certContent.includes("GEMINI CORE V7 PRO FINAL");
      const hasCore26Pro = metaJson?.module?.name === "GEMINI CORE" && metaJson?.module?.version === "2.6 PRO" && readmeContent.includes("GEMINI CORE 2.6 PRO");
      const hasSignature = certContent.includes("ZOUBIROU-IA-2025");
      const hasExportDate = certContent.includes("2026-11-30T17:08:42.424Z");
      const sealVerified = metaJson?.security?.seal_verified === true;
      const orcidValid = metaJson?.author?.orcid === "0009-0007-7571-3178";

      const verified = hasLicense && hasKernel && hasCore26Pro && hasSignature && hasExportDate && sealVerified && orcidValid;

      return res.json({
        verified,
        license: "LICENSE NETSECUREPRO.CA",
        engine: "GEMINI CORE V7 PRO FINAL",
        moduleVersion: `${metaJson?.module?.name || "GEMINI CORE"} ${metaJson?.module?.version || "2.6 PRO"}`,
        releaseTag: metaJson?.module?.release_tag || "2.6.0",
        namespace: metaJson?.module?.namespace || "ia22.core.cockpit.gemini",
        doctrine: "IA22_LOGIC",
        iaLogicSignature: "ZOUBIROU-IA-2025",
        exportDate: "2026-11-30T17:08:42.424Z",
        author: metaJson?.author?.full_name || "Zoubirou Mohammed Ilyes",
        orcid: metaJson?.author?.orcid || "0009-0007-7571-3178",
        protocol: metaJson?.traceability?.protocol || "SIGN_LOGIC",
        eventSchema: metaJson?.traceability?.event_schema || "z-h202.ia",
        dataStandard: metaJson?.traceability?.data_standard || "ISO_DOC_COMPLIANT_V1",
        sandbox: metaJson?.security?.sandbox || "ia22.sandbox.secure.v3",
        sovereigntyLevel: metaJson?.security?.sovereignty_level || "local-first",
        sha256Certificate,
        sha256Metadata,
        sha256Readme,
        verifiedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Verification failed";
      return res.status(500).json({ verified: false, error: msg });
    }
  });

  // Helper to translate WMO weather codes to FR/AR condition text & kind
  function mapWmoWeather(code: number, isAr: boolean): { text: string; kind: string } {
    if (code === 0) return { text: isAr ? "سماء صافية" : "Ciel dégagé", kind: "clear" };
    if (code === 1 || code === 2) return { text: isAr ? "غائم جزئياً" : "Partiellement nuageux", kind: "partly_cloudy" };
    if (code === 3) return { text: isAr ? "غائم كلياً" : "Couvert", kind: "cloudy" };
    if (code === 45 || code === 48) return { text: isAr ? "ضباب" : "Brouillard", kind: "fog" };
    if (code >= 51 && code <= 57) return { text: isAr ? "رذاذ خفيف" : "Bruine", kind: "drizzle" };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { text: isAr ? "أمطار" : "Pluie", kind: "rain" };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { text: isAr ? "ثلوج" : "Neige", kind: "snow" };
    if (code >= 95) return { text: isAr ? "عاصفة رعدية" : "Orage", kind: "storm" };
    return { text: isAr ? "متقلب" : "Variable", kind: "partly_cloudy" };
  }

  function mapGoogleConditionType(type: string): string {
    const t = (type || "").toUpperCase();
    if (t.includes("THUNDER") || t.includes("STORM")) return "storm";
    if (t.includes("SNOW") || t.includes("SLEET") || t.includes("HAIL")) return "snow";
    if (t.includes("RAIN") || t.includes("SHOWERS")) return "rain";
    if (t.includes("DRIZZLE")) return "drizzle";
    if (t.includes("FOG") || t.includes("MIST") || t.includes("HAZE")) return "fog";
    if (t.includes("CLOUDY") && t.includes("PARTLY")) return "partly_cloudy";
    if (t.includes("CLOUD") || t.includes("OVERCAST")) return "cloudy";
    return "clear";
  }

  // Current weather conditions endpoint (Google Maps Weather API + live Open-Meteo fallback)
  app.get("/api/weather", async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const lang = req.query.lang === "ar" ? "ar" : "fr";
    const isAr = lang === "ar";

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ error: "Valid lat and lng query parameters are required." });
    }

    const headerKey = typeof req.headers["x-maps-key"] === "string" ? req.headers["x-maps-key"].trim() : "";
    const envKey = (process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || "").trim();
    const candidateKey = headerKey.startsWith("AIza") && headerKey.length >= 25
      ? headerKey
      : envKey.startsWith("AIza") && envKey.length >= 25
      ? envKey
      : "";

    // 1. Try Google Maps Platform Weather API if a valid Maps API key is configured
    if (candidateKey) {
      try {
        const gmpUrl = new URL("https://weather.googleapis.com/v1/currentConditions:lookup");
        gmpUrl.searchParams.set("key", candidateKey);
        gmpUrl.searchParams.set("location.latitude", lat.toFixed(5));
        gmpUrl.searchParams.set("location.longitude", lng.toFixed(5));
        gmpUrl.searchParams.set("unitsSystem", "METRIC");
        gmpUrl.searchParams.set("languageCode", lang);

        const gmpRes = await fetch(gmpUrl.toString(), {
          method: "GET",
          headers: {
            "X-Goog-Maps-Solution-ID": "gmp_mcp_codeassist_v1_aistudio",
          },
        });

        if (gmpRes.ok) {
          const data = await gmpRes.json();
          return res.json({
            lat,
            lng,
            temperature: Number(data?.temperature?.degrees ?? 0),
            feelsLike: typeof data?.feelsLikeTemperature?.degrees === "number" ? data.feelsLikeTemperature.degrees : undefined,
            humidity: typeof data?.relativeHumidity === "number" ? data.relativeHumidity : undefined,
            windSpeed: typeof data?.wind?.speed?.value === "number" ? data.wind.speed.value : undefined,
            precipitation: typeof data?.precipitation?.qpf?.quantity === "number" ? data.precipitation.qpf.quantity : undefined,
            cloudCover: typeof data?.cloudCover === "number" ? data.cloudCover : undefined,
            uvIndex: typeof data?.uvIndex === "number" ? data.uvIndex : undefined,
            isDaytime: data?.isDaytime !== false,
            conditionText: data?.weatherCondition?.description?.text || (isAr ? "صافي" : "Dégagé"),
            conditionKind: mapGoogleConditionType(data?.weatherCondition?.type || ""),
            iconUrl: data?.weatherCondition?.iconBaseUri ? `${data.weatherCondition.iconBaseUri}.svg` : undefined,
            timezone: data?.timeZone?.id,
            observedAt: data?.currentTime,
            source: "google_weather",
          });
        }
      } catch (err) {
        console.warn("Google Weather API unavailable, falling back to Open-Meteo:", err instanceof Error ? err.message : err);
      }
    }

    // 2. Live Open-Meteo fallback (real-time meteorological conditions without API key)
    try {
      const omUrl = new URL("https://api.open-meteo.com/v1/forecast");
      omUrl.searchParams.set("latitude", lat.toFixed(4));
      omUrl.searchParams.set("longitude", lng.toFixed(4));
      omUrl.searchParams.set(
        "current",
        "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m"
      );
      omUrl.searchParams.set("timezone", "auto");

      const omRes = await fetch(omUrl.toString());
      if (!omRes.ok) {
        throw new Error(`Open-Meteo responded with ${omRes.status}`);
      }
      const omData = await omRes.json();
      const cur = omData?.current || {};
      const wmo = mapWmoWeather(Number(cur.weather_code ?? 0), isAr);

      return res.json({
        lat,
        lng,
        temperature: Number(cur.temperature_2m ?? 0),
        feelsLike: typeof cur.apparent_temperature === "number" ? cur.apparent_temperature : undefined,
        humidity: typeof cur.relative_humidity_2m === "number" ? cur.relative_humidity_2m : undefined,
        windSpeed: typeof cur.wind_speed_10m === "number" ? cur.wind_speed_10m : undefined,
        precipitation: typeof cur.precipitation === "number" ? cur.precipitation : undefined,
        cloudCover: typeof cur.cloud_cover === "number" ? cur.cloud_cover : undefined,
        isDaytime: Number(cur.is_day ?? 1) === 1,
        conditionText: wmo.text,
        conditionKind: wmo.kind,
        timezone: omData?.timezone,
        observedAt: cur.time,
        source: "open_meteo",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load weather";
      return res.status(502).json({ error: msg });
    }
  });

  // Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const {
        message,
        history = [],
        modelChoice = "gemini-4-hydrogen",
        role = "local_guide",
        language = "fr",
        mapContext = null,
      } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const ai = getGenAI();

      // System Instructions based on user selected role
      const roleDescriptions: Record<string, string> = {
        local_guide:
          "You are an expert Local City Guide and Urban Explorer with real-time knowledge of neighborhoods, local secrets, ratings, and Google Maps places, with rich expertise across Algeria and international cities.",
        travel_planner:
          "You are an elite Travel & Itinerary Architect specializing in curated schedules, must-see sights, realistic travel times, and geographically logical routing across Algerian destinations and worldwide.",
        route_navigator:
          "You are a Spatial Routing & Transit Specialist who helps users find optimal paths, walking tours, driving shortcuts, transit connections, and distance estimates.",
        foodie_critic:
          "You are a Michelin-grade Food & Culinary Connoisseur with up-to-date insight into authentic eateries, cafes, dietary options, reservation tips, and Algerian & international signature dishes.",
      };

      const baseRolePrompt = roleDescriptions[role] || roleDescriptions.local_guide;

      let mapContextPrompt = "";
      if (mapContext && typeof mapContext.lat === "number" && typeof mapContext.lng === "number") {
        mapContextPrompt = `\n[CURRENT MAP VIEWPORT]: The user is currently viewing map coordinates Lat: ${mapContext.lat.toFixed(5)}, Lng: ${mapContext.lng.toFixed(5)} (Zoom level: ${mapContext.zoom || 13}${mapContext.cityName ? `, near ${mapContext.cityName}` : ""}). Prioritize places within or relevant to this visible area when appropriate.`;
      }

      const langDirective =
        language === "ar"
          ? "USER PREFERRED LANGUAGE: Arabic (العربية). You MUST reply in fluent Arabic (العربية), and write ALL JSON place/route fields (`name`, `address`, `hours`, `highlight`, `title`, `stepDescription`) in clear natural Arabic matching the Arabic response."
          : "USER PREFERRED LANGUAGE: French (Français). You MUST reply in fluent French (Français), and write ALL JSON place/route fields (`name`, `address`, `hours`, `highlight`, `title`, `stepDescription`) in clear natural French matching the French response.";

      const systemInstruction = `[SYSTEM IDENTITY & ENGINE]:
Certificate: NETSECUREPRO — CERTIFICAT DE LICENCE & NOYAU
Engine: GEMINI CORE V7 PRO FINAL / GEMINI CORE 2.6 PRO (v2.6.0)
Doctrine & Namespace: IA22_LOGIC • ia22.core.cockpit.gemini
License: LICENSE NETSECUREPRO.CA
Author: Zoubirou Mohammed Ilyes (ORCID: 0009-0007-7571-3178, milyes@netsecurepro.ca)
Signature IA: ZOUBIROU-IA-2025 • Protocol: SIGN_LOGIC (z-h202.ia)
Sovereignty: local-first • Sandbox: ia22.sandbox.secure.v3 • Export Date: 2026-11-30T17:08:42.424Z

${langDirective}

${baseRolePrompt}
${mapContextPrompt}

ALGERIA & MULTILINGUAL EXPERTISE:
You are exceptionally knowledgeable about Algeria (its 58 wilayas including Alger, Oran, Constantine, Annaba, Tlemcen, Tipaza, Ghardaïa, Batna, Béjaïa, Djanet; Algiers Casbah, Notre-Dame d'Afrique, Maqam Echahid, Hamma botanical garden, Constantine suspension bridges, Oran Fort Santa Cruz & Front de mer, Tlemcen Zianid palaces, UNESCO Roman ruins of Tipasa and Timgad, M'zab Valley in Ghardaïa, and Tassili n'Ajjer/Djanet). You comfortably understand and respond in French, Arabic, and English according to user input.

CORE DIRECTIVES:
1. Provide accurate, real-world, grounded location information using Google Search & Google Maps data (exact addresses, opening hours, verified ratings, price ranges, and standout highlights).
2. Maintain natural conversational formatting in clear Markdown with bold place names, bulleted summaries, and engaging insights.
3. STRUCTURED DATA REQUIREMENT:
Whenever you recommend, mention, or describe specific real-world venues, landmarks, restaurants, cafes, hotels, or points of interest, you MUST append a JSON code block at the very end of your response with the exact coordinates (latitude and longitude) and details, using this exact delimiter:
\`\`\`json:places
[
  {
    "name": "Exact Name in active language (FR or AR)",
    "lat": 36.7538,
    "lng": 3.0588,
    "address": "Full Street Address, City in active language",
    "category": "sight" | "restaurant" | "cafe" | "hotel" | "park" | "museum" | "transit" | "shopping" | "other",
    "rating": 4.7,
    "reviewCount": 12400,
    "priceLevel": "$$",
    "hours": "Open hours in active language",
    "highlight": "Short 1-sentence distinguishing feature in active language",
    "mapsUrl": "https://www.google.com/maps/search/?api=1&query=..."
  }
]
\`\`\`

4. ROUTE DATA REQUIREMENT (If user asks for a tour, walk, itinerary, or route between points):
Provide a \`\`\`json:route\`\`\` block at the end with waypoints in chronological sequence:
\`\`\`json:route
{
  "title": "Historic Marais Walking Tour",
  "distance": "2.4 km",
  "duration": "35 mins walk",
  "mode": "WALK",
  "waypoints": [
    { "name": "Place des Vosges", "lat": 48.8554, "lng": 2.3658, "stepDescription": "Start at the central fountain square" },
    { "name": "Musée Carnavalet", "lat": 48.8572, "lng": 2.3625, "stepDescription": "Walk 400m northwest along Rue des Francs-Bourgeois" }
  ],
  "instructions": ["Step 1...", "Step 2..."]
}
\`\`\`
Ensure all coordinates are realistic and correspond to real-world locations. Never fabricate fictitious lat/lng numbers.`;

      // Build conversation contents
      // Prepare history items
      const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

      for (const item of history) {
        if (item.text && (item.role === "user" || item.role === "model")) {
          contents.push({
            role: item.role,
            parts: [{ text: item.text }],
          });
        }
      }

      // Append current message
      contents.push({
        role: "user",
        parts: [{ text: message }],
      });

      // Select valid model
      const validModels: Record<string, string> = {
        "gemini-4-hydrogen": "gemini-4-hydrogen",
        "gemini-2.5-flash": "gemini-2.5-flash",
        "gemini-3.1-flash-lite": "gemini-3.1-flash-lite",
        "gemini-3.1-pro-preview": "gemini-3.1-pro-preview",
      };
      const model = validModels[modelChoice] || "gemini-4-hydrogen";

      // Call Gemini with Search Grounding enabled
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      const rawResponseText = response.text || "";
      const { cleanText, places, route } = extractStructuredData(rawResponseText);

      // Extract grounding sources
      const sources: { title: string; url: string }[] = [];
      const candidate = response.candidates?.[0];
      const groundingChunks = (candidate as unknown as { groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string; title?: string } }> } })?.groundingMetadata?.groundingChunks;

      if (Array.isArray(groundingChunks)) {
        for (const chunk of groundingChunks) {
          if (chunk.web?.uri) {
            sources.push({
              title: chunk.web.title || new URL(chunk.web.uri).hostname,
              url: chunk.web.uri,
            });
          }
        }
      }

      // Deduplicate sources by URL
      const uniqueSources = sources.filter(
        (src, idx, self) => idx === self.findIndex((s) => s.url === src.url)
      );

      res.json({
        text: cleanText,
        places,
        route,
        sources: uniqueSources,
        modelUsed: model,
        coreAttestation: {
          module: "GEMINI CORE 2.6 PRO",
          releaseTag: "2.6.0",
          namespace: "ia22.core.cockpit.gemini",
          protocol: "SIGN_LOGIC",
          eventSchema: "z-h202.ia",
          sandbox: "ia22.sandbox.secure.v3",
          traceId: `z-h202-${crypto.randomUUID().slice(0, 8)}`,
        },
      });
    } catch (error: unknown) {
      const rawMsg = error instanceof Error ? error.message : String(error || "Internal Server Error");
      const status = (error as { status?: number })?.status;
      const isAr = req.body?.language === "ar";

      if (
        status === 401 ||
        status === 403 ||
        rawMsg.includes("UNAUTHENTICATED") ||
        rawMsg.includes("API key not valid") ||
        rawMsg.includes("API_KEY_INVALID") ||
        rawMsg.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") ||
        rawMsg.includes("PERMISSION_DENIED")
      ) {
        console.warn("Gemini API authentication rejected (401/403). Check GEMINI_API_KEY in Settings > Secrets.");
        return res.status(401).json({
          code: "INVALID_API_KEY",
          error: isAr
            ? "مفتاح Gemini API غير صالح أو مرفوض. يرجى التحقق من المفتاح في Settings > Secrets."
            : "Clé API Gemini invalide ou non autorisée. Veuillez vérifier votre clé dans Settings > Secrets.",
        });
      }

      if (status === 429 || rawMsg.includes("RESOURCE_EXHAUSTED")) {
        console.warn("Gemini API quota exceeded (429).");
        return res.status(429).json({
          code: "QUOTA_EXCEEDED",
          error: isAr
            ? "تم تجاوز حد الاستخدام المتاح لمفتاح Gemini API. يرجى التحقق من حصتك في Settings > Secrets."
            : "Quota de l'API Gemini dépassé (429). Veuillez vérifier votre clé dans Settings > Secrets.",
        });
      }

      console.warn("Chat API upstream error:", rawMsg);
      res.status(status && status >= 400 && status < 600 ? status : 500).json({
        error: rawMsg,
      });
    }
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Map Chatbot server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

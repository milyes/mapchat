import express, { Request, Response, NextFunction } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
let groundingCooldownUntil = 0;

function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY environment variable is not set. Please configure it in Settings > Secrets."
      );
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

interface PlaceExtraction {
  name: string;
  nameAr?: string;
  lat: number;
  lng: number;
  address: string;
  addressAr?: string;
  category: string;
  rating?: number;
  reviewCount?: number;
  priceLevel?: string;
  hours?: string;
  hoursAr?: string;
  highlight?: string;
  highlightAr?: string;
  mapsUrl?: string;
  website?: string;
  isUnesco?: boolean;
  wilaya?: string;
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

function isGroundingRateLimitOrToolError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("grounding") ||
    msg.includes("google_search") ||
    msg.includes("search")
  );
}

function mapWeatherCodeToText(code: number, lang: "fr" | "ar"): string {
  const frMap: Record<number, string> = {
    0: "Ciel dégagé",
    1: "Principalement dégagé",
    2: "Partiellement nuageux",
    3: "Couvert",
    45: "Brouillard",
    48: "Brouillard givrant",
    51: "Bruine légère",
    53: "Bruine modérée",
    61: "Pluie légère",
    63: "Pluie modérée",
    65: "Pluie forte",
    80: "Averses légères",
    95: "Orage",
  };
  const arMap: Record<number, string> = {
    0: "سماء صافية",
    1: "صافي غالباً",
    2: "غائم جزئياً",
    3: "غائم",
    45: "ضباب",
    48: "ضباب كثيف",
    51: "رذاذ خفيف",
    53: "رذاذ معتدل",
    61: "أمطار خفيفة",
    63: "أمطار معتدلة",
    65: "أمطار غزيرة",
    80: "زخات مطرية",
    95: "عاصفة رعدية",
  };
  const dict = lang === "ar" ? arMap : frMap;
  return dict[code] || (lang === "ar" ? "طقس معتدل" : "Temps variable");
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  const expectedPasscode = (process.env.APP_PASSCODE || "1776").trim();

  app.use(express.json({ limit: "5mb" }));

  // =========================================================================
  // ALL /api/* ROUTES STRICTLY REGISTERED BEFORE VITE MIDDLEWARE / STATIC FILES
  // =========================================================================

  // 1. Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "MapChat Algérie FR/AR",
      core: "GEMINI CORE V7 PRO FINAL",
      signature: "ZOUBIROU-IA-2025",
      license: "NETSECUREPRO.CA",
      timestamp: new Date().toISOString(),
    });
  });

  // 2. Runtime config (auto-detects Google Maps key without requiring manual entry)
  app.get("/api/config", (_req, res) => {
    const rawMapsKey = (
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      ""
    ).trim();
    const isValidFormat = /^AIza[0-9A-Za-z_-]{20,}$/.test(rawMapsKey);
    res.json({
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      mapsKey: isValidFormat ? rawMapsKey : "",
      passcodeRequired: Boolean(expectedPasscode),
      defaultCenter: { lat: 36.7538, lng: 3.0588 }, // Alger, Algérie
    });
  });

  // 3. Server-side passcode verification (APP_PASSCODE=1776)
  app.post("/api/verify-passcode", (req, res) => {
    const { passcode } = req.body || {};
    const submitted = typeof passcode === "string" ? passcode.trim() : String(passcode || "").trim();
    if (!expectedPasscode) {
      return res.json({ valid: true });
    }
    if (submitted === expectedPasscode) {
      return res.json({ valid: true, signature: "ZOUBIROU-IA-2025" });
    }
    return res.status(401).json({ valid: false, error: "Code d'accès invalide" });
  });

  // 4. Official Certification Verification endpoint
  app.get("/api/verify-certificate", (_req, res) => {
    res.json({
      license: "LICENSE NETSECUREPRO.CA",
      core: "GEMINI CORE V7 PRO FINAL • GEMINI CORE 2.6 PRO",
      signature: "ZOUBIROU-IA-2025",
      author: "Mohammed Ilyes Zoubirou",
      repo: "milyes/mapchat-",
      verified: true,
      issuedAt: "2025",
    });
  });

  // 5. Live Weather endpoint (Open-Meteo with graceful fallback)
  app.get("/api/weather", async (req, res) => {
    const lat = Number(req.query.lat) || 36.7538;
    const lng = Number(req.query.lng) || 3.0588;
    const city = typeof req.query.city === "string" && req.query.city.trim() ? req.query.city.trim() : "Alger";
    const lang = req.query.lang === "ar" ? "ar" : "fr";

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
      const weatherRes = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (!weatherRes.ok) {
        throw new Error(`Open-Meteo HTTP ${weatherRes.status}`);
      }
      const data = (await weatherRes.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          weather_code?: number;
          wind_speed_10m?: number;
        };
      };

      const current = data.current || {};
      const code = Number(current.weather_code ?? 0);

      res.json({
        city,
        temperature: Math.round(Number(current.temperature_2m ?? 22)),
        humidity: Math.round(Number(current.relative_humidity_2m ?? 55)),
        windSpeed: Math.round(Number(current.wind_speed_10m ?? 12)),
        weatherCode: code,
        condition: mapWeatherCodeToText(code, lang),
        isLive: true,
      });
    } catch (err) {
      console.warn("Weather fetch fallback triggered:", err);
      res.json({
        city,
        temperature: 22,
        humidity: 58,
        windSpeed: 14,
        weatherCode: 1,
        condition: mapWeatherCodeToText(1, lang),
        isLive: false,
      });
    }
  });

  // 6. Chat endpoint with clean Search Grounding fallback
  app.post("/api/chat", async (req, res) => {
    try {
      const {
        message,
        history = [],
        modelChoice = "gemini-4-hydrogen",
        role = "local_guide",
        lang = "fr",
        mapContext = null,
      } = req.body || {};

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const ai = getGenAI();

      const roleDescriptions: Record<string, string> = {
        local_guide:
          "You are an expert Algerian Local Guide and Heritage Specialist with knowledge of Algerian wilayas, UNESCO World Heritage sites, neighborhoods, ratings, and Google Maps places.",
        travel_planner:
          "You are an elite Travel & Itinerary Architect specializing in Algeria, curated schedules, must-see sights, realistic travel times, and geographically logical routing.",
        route_navigator:
          "You are a Spatial Routing & Transit Specialist for Algeria (Algiers Metro, Tramway, SNTF trains, cable cars, highways) who helps users find optimal paths, walking tours, and distances.",
        foodie_critic:
          "You are an Algerian Gastronomy & Culinary Connoisseur with insight into authentic Algerian restaurants, historic Moorish cafes, traditional dishes, and signature pastries.",
      };

      const baseRolePrompt = roleDescriptions[role] || roleDescriptions.local_guide;
      const responseLanguageInstruction =
        lang === "ar"
          ? "CRITICAL LANGUAGE RULE: Respond fluently in Arabic (العربية) unless the user explicitly writes in another language. Include Arabic names and details in your Markdown explanation."
          : "CRITICAL LANGUAGE RULE: Respond fluently in French (Français) unless the user explicitly writes in another language. Provide clear, natural French explanations.";

      let mapContextPrompt = "";
      if (mapContext && typeof mapContext.lat === "number" && typeof mapContext.lng === "number") {
        mapContextPrompt = `\n[CURRENT MAP VIEWPORT]: The user is viewing Lat: ${mapContext.lat.toFixed(5)}, Lng: ${mapContext.lng.toFixed(5)} (Zoom: ${mapContext.zoom || 13}${mapContext.cityName ? `, Wilaya/City: ${mapContext.cityName}` : ", Algérie"}). Prioritize relevant Algerian places when appropriate.`;
      }

      const systemInstruction = `${baseRolePrompt}
${responseLanguageInstruction}
${mapContextPrompt}

CORE DIRECTIVES:
1. Provide accurate, real-world location information focused on Algeria (and any location requested), including addresses, opening hours, ratings, and highlights.
2. Format responses cleanly in Markdown with bold place names and concise bullet points.
3. STRUCTURED DATA REQUIREMENT:
Whenever you recommend or describe specific real-world venues, landmarks, restaurants, cafes, or points of interest, append a JSON code block at the end using this exact delimiter:
\`\`\`json:places
[
  {
    "name": "Exact Name in French/Latin",
    "nameAr": "الاسم بالعربية",
    "lat": 36.7844,
    "lng": 3.0603,
    "address": "Full Street Address, Wilaya, Algérie",
    "addressAr": "العنوان الكامل بالعربية",
    "category": "sight" | "restaurant" | "cafe" | "hotel" | "park" | "museum" | "transit" | "shopping" | "other",
    "rating": 4.8,
    "reviewCount": 3200,
    "priceLevel": "$$",
    "hours": "09:00 - 18:00",
    "highlight": "Short 1-sentence highlight in French",
    "highlightAr": "وصف موجز بالعربية",
    "mapsUrl": "https://www.google.com/maps/search/?api=1&query=..."
  }
]
\`\`\`

4. ROUTE DATA REQUIREMENT (If user asks for a tour, walk, itinerary, or route):
Provide a \`\`\`json:route\`\`\` block at the end:
\`\`\`json:route
{
  "title": "Route Title",
  "distance": "2.4 km",
  "duration": "35 min",
  "mode": "WALK",
  "waypoints": [
    { "name": "Start Point", "lat": 36.7844, "lng": 3.0603, "stepDescription": "Step description" }
  ],
  "instructions": ["Step 1...", "Step 2..."]
}
\`\`\`
Ensure all coordinates correspond to real-world locations. Never fabricate fictitious coordinates.`;

      const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

      if (Array.isArray(history)) {
        for (const item of history) {
          if (item && item.text && (item.role === "user" || item.role === "model")) {
            contents.push({
              role: item.role,
              parts: [{ text: String(item.text) }],
            });
          }
        }
      }

      contents.push({
        role: "user",
        parts: [{ text: message }],
      });

      const validModels: Record<string, string> = {
        "gemini-4-hydrogen": "gemini-4-hydrogen",
        "gemini-3.1-flash-lite": "gemini-3.1-flash-lite",
        "gemini-3.5-flash": "gemini-4-hydrogen",
      };
      const model = validModels[modelChoice] || "gemini-4-hydrogen";

      let response: GenerateContentResponse;
      let grounded = Date.now() >= groundingCooldownUntil;
      let fallbackUsed = !grounded;
      let finalModelUsed = model;

      const generateDirectWithModelFallback = async (): Promise<GenerateContentResponse> => {
        try {
          return await ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
            },
          });
        } catch (directError: unknown) {
          if (isGroundingRateLimitOrToolError(directError) && model !== "gemini-3.1-flash-lite") {
            finalModelUsed = "gemini-3.1-flash-lite";
            return await ai.models.generateContent({
              model: finalModelUsed,
              contents,
              config: {
                systemInstruction,
              },
            });
          }
          throw directError;
        }
      };

      if (!grounded) {
        response = await generateDirectWithModelFallback();
      } else {
        try {
          response = await ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
              tools: [{ googleSearch: {} }],
            },
          });
        } catch (groundingError: unknown) {
          if (isGroundingRateLimitOrToolError(groundingError)) {
            groundingCooldownUntil = Date.now() + 5 * 60 * 1000;
            console.info("Google Search Grounding quota reached; using direct generation fallback for 5 minutes.");
            grounded = false;
            fallbackUsed = true;
            response = await generateDirectWithModelFallback();
          } else {
            throw groundingError;
          }
        }
      }

      const rawResponseText = response.text || "";
      const { cleanText, places, route } = extractStructuredData(rawResponseText);

      const sources: { title: string; url: string }[] = [];
      if (grounded) {
        const candidate = response.candidates?.[0];
        const groundingChunks = (
          candidate as unknown as {
            groundingMetadata?: {
              groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
            };
          }
        )?.groundingMetadata?.groundingChunks;

        if (Array.isArray(groundingChunks)) {
          for (const chunk of groundingChunks) {
            if (chunk.web?.uri) {
              try {
                sources.push({
                  title: chunk.web.title || new URL(chunk.web.uri).hostname,
                  url: chunk.web.uri,
                });
              } catch {
                // Skip invalid URI
              }
            }
          }
        }
      }

      const uniqueSources = sources.filter(
        (src, idx, self) => idx === self.findIndex((s) => s.url === src.url)
      );

      res.json({
        text: cleanText,
        places,
        route,
        sources: uniqueSources,
        modelUsed: finalModelUsed,
        grounded,
        fallbackUsed,
      });
    } catch (error: unknown) {
      const rawMsg = error instanceof Error ? error.message : "Internal Server Error";
      const isQuota =
        rawMsg.includes("429") ||
        rawMsg.toLowerCase().includes("resource_exhausted") ||
        rawMsg.toLowerCase().includes("quota");
      if (isQuota) {
        console.info("Chat API quota reached (429); returning structured retry message to client.");
      } else {
        console.error("Chat API Error:", rawMsg);
      }
      const statusCode = isQuota ? 429 : 500;
      const errMsg = isQuota
        ? "Quota Gemini API dépassé (429 RESOURCE_EXHAUSTED). Veuillez sélectionner une clé API facturée dans Settings > Secrets ou réessayer après réinitialisation du quota."
        : rawMsg;
      res.status(statusCode).json({
        error: errMsg,
      });
    }
  });

  // 7. Catch-all for unknown /api/* routes — ALWAYS return JSON 404 (never HTML)
  app.all("/api/*", (req, res) => {
    res.status(404).json({
      error: "Route API introuvable",
      path: req.originalUrl,
    });
  });

  // 8. Global Express Error Handler — guarantees JSON responses on /api/* errors
  app.use((err: Error & { status?: number }, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      return next(err);
    }
    console.error("Express Global Error:", err);
    if (req.path.startsWith("/api/")) {
      return res.status(err.status || 500).json({
        error: err.message || "Erreur interne du serveur API",
      });
    }
    res.status(err.status || 500).send(err.message || "Internal Server Error");
  });

  // =========================================================================
  // VITE MIDDLEWARE (DEV) OR STATIC ASSETS (PROD) — STRICTLY AFTER /api/*
  // =========================================================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MapChat Algérie server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

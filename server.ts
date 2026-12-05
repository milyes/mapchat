import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please configure it in AI Studio.");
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
    const mapsKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      "";
    res.json({
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      mapsKey,
    });
  });

  // Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const {
        message,
        history = [],
        modelChoice = "gemini-3.5-flash",
        role = "local_guide",
        mapContext = null,
      } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const ai = getGenAI();

      // System Instructions based on user selected role
      const roleDescriptions: Record<string, string> = {
        local_guide:
          "You are an expert Local City Guide and Urban Explorer with real-time knowledge of neighborhoods, local secrets, ratings, and Google Maps places.",
        travel_planner:
          "You are an elite Travel & Itinerary Architect specializing in curated schedules, must-see sights, realistic travel times, and geographically logical routing.",
        route_navigator:
          "You are a Spatial Routing & Transit Specialist who helps users find optimal paths, walking tours, driving shortcuts, transit connections, and distance estimates.",
        foodie_critic:
          "You are a Michelin-grade Food & Culinary Connoisseur with up-to-date insight into authentic eateries, cafes, dietary options, reservation tips, and signature dishes.",
      };

      const baseRolePrompt = roleDescriptions[role] || roleDescriptions.local_guide;

      let mapContextPrompt = "";
      if (mapContext && typeof mapContext.lat === "number" && typeof mapContext.lng === "number") {
        mapContextPrompt = `\n[CURRENT MAP VIEWPORT]: The user is currently viewing map coordinates Lat: ${mapContext.lat.toFixed(5)}, Lng: ${mapContext.lng.toFixed(5)} (Zoom level: ${mapContext.zoom || 13}${mapContext.cityName ? `, near ${mapContext.cityName}` : ""}). Prioritize places within or relevant to this visible area when appropriate.`;
      }

      const systemInstruction = `${baseRolePrompt}
${mapContextPrompt}

CORE DIRECTIVES:
1. Provide accurate, real-world, grounded location information using Google Search & Google Maps data (exact addresses, opening hours, verified ratings, price ranges, and standout highlights).
2. Maintain natural conversational formatting in clear Markdown with bold place names, bulleted summaries, and engaging insights.
3. STRUCTURED DATA REQUIREMENT:
Whenever you recommend, mention, or describe specific real-world venues, landmarks, restaurants, cafes, hotels, or points of interest, you MUST append a JSON code block at the very end of your response with the exact coordinates (latitude and longitude) and details, using this exact delimiter:
\`\`\`json:places
[
  {
    "name": "Exact Name",
    "lat": 48.8584,
    "lng": 2.2945,
    "address": "Full Street Address, City",
    "category": "sight" | "restaurant" | "cafe" | "hotel" | "park" | "museum" | "transit" | "shopping" | "other",
    "rating": 4.7,
    "reviewCount": 12400,
    "priceLevel": "$$",
    "hours": "Open 9:00 AM - 11:45 PM",
    "highlight": "Short 1-sentence distinguishing feature or specialty",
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
        "gemini-3.5-flash": "gemini-3.5-flash",
        "gemini-3.1-flash-lite": "gemini-3.1-flash-lite",
        "gemini-3.1-pro-preview": "gemini-3.1-pro-preview",
      };
      const model = validModels[modelChoice] || "gemini-3.5-flash";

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
      });
    } catch (error: unknown) {
      console.error("Chat API Error:", error);
      const errMsg = error instanceof Error ? error.message : "Internal Server Error";
      res.status(500).json({
        error: errMsg,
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

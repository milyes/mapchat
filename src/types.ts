export type Language = 'fr' | 'ar';

export type CategoryType =
  | 'restaurant'
  | 'cafe'
  | 'sight'
  | 'hotel'
  | 'park'
  | 'museum'
  | 'transit'
  | 'shopping'
  | 'other';

export interface PlaceItem {
  id: string;
  name: string;
  nameAr?: string;
  lat: number;
  lng: number;
  address: string;
  addressAr?: string;
  category: CategoryType;
  rating?: number;
  reviewCount?: number;
  priceLevel?: string;
  openNow?: boolean;
  hours?: string;
  hoursAr?: string;
  description?: string;
  highlight?: string;
  highlightAr?: string;
  mapsUrl?: string;
  website?: string;
  isUnesco?: boolean;
  wilaya?: string;
}

export interface RouteWaypoint {
  name: string;
  lat: number;
  lng: number;
  stepDescription?: string;
}

export interface RouteInfo {
  title: string;
  distance?: string;
  duration?: string;
  mode?: 'WALK' | 'DRIVE' | 'TRANSIT' | 'BICYCLE';
  waypoints: RouteWaypoint[];
  instructions?: string[];
}

export interface GroundingSource {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  modelUsed?: string;
  places?: PlaceItem[];
  route?: RouteInfo;
  sources?: GroundingSource[];
  grounded?: boolean;
  fallbackUsed?: boolean;
  isError?: boolean;
  originalQuery?: string;
}

export type ModelId = 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';

export interface AssistantRole {
  id: string;
  name: string;
  nameAr: string;
  iconName: string;
  description: string;
  descriptionAr: string;
  defaultModel: ModelId;
  promptPlaceholder: string;
  promptPlaceholderAr: string;
  suggestedQueries: string[];
  suggestedQueriesAr: string[];
  systemPrompt: string;
}

export interface MapViewport {
  center: { lat: number; lng: number };
  zoom: number;
  selectedPlaceId?: string | null;
}

export interface WeatherInfo {
  city: string;
  temperature: number;
  windSpeed: number;
  humidity?: number;
  weatherCode: number;
  condition: string;
  isLive: boolean;
}

export interface CertificateInfo {
  license: string;
  core: string;
  signature: string;
  author: string;
  repo: string;
  verified: boolean;
  issuedAt: string;
}

export const CORE_ENGINE = 'GEMINI CORE V7 PRO FINAL • GEMINI CORE 2.6 PRO';
export const LICENSE_NAME = 'LICENSE NETSECUREPRO.CA';
export const IA_LOGIC_SIGNATURE = 'ZOUBIROU-IA-2025';

export const IA22_CERTIFICATION_METADATA = {
  module: {
    name: 'GEMINI CORE',
    version: 'V7 PRO FINAL / 2.6 PRO',
    releaseTag: 'v7-pro-final',
    releaseDate: '2025',
    namespace: 'netsecurepro.ca/mapchat-algerie',
    doctrine: 'Sovereign Bilingual Geospatial Intelligence',
    status: 'VERIFIED',
  },
  author: {
    fullName: 'Mohammed Ilyes Zoubirou',
    orcid: 'milyes/mapchat-',
  },
  traceability: {
    protocol: 'HTTPS / JSON-REST',
    eventSchema: 'IA22-GEO-EVENT-V2',
    dataStandard: 'GeoJSON / Schema.org',
  },
  security: {
    sandbox: 'Isolated Server-Side Proxy',
    sovereigntyLevel: 'NETSECUREPRO-CERTIFIED',
  },
} as const;


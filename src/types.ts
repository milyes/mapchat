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

export interface CoreAttestation {
  module: string;
  releaseTag: string;
  namespace: string;
  protocol: string;
  eventSchema: string;
  sandbox: string;
  traceId: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  modelUsed?: string;
  coreAttestation?: CoreAttestation;
  places?: PlaceItem[];
  route?: RouteInfo;
  sources?: GroundingSource[];
  isError?: boolean;
}

export type ModelId = 'gemini-4-hydrogen' | 'gemini-2.5-flash' | 'gemini-3.1-flash-lite' | 'gemini-3.1-pro-preview';

export interface AssistantRole {
  id: string;
  name: string;
  iconName: string;
  description: string;
  defaultModel: ModelId;
  promptPlaceholder: string;
  suggestedQueries: string[];
  systemPrompt: string;
}

export interface MapViewport {
  center: { lat: number; lng: number };
  zoom: number;
  selectedPlaceId?: string | null;
}

export interface CameraCommand {
  lat: number;
  lng: number;
  zoom: number;
  bounds?: Array<{ lat: number; lng: number }>;
  seq: number;
}

export type WeatherConditionKind =
  | 'clear'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherInfo {
  lat: number;
  lng: number;
  temperature: number;
  feelsLike?: number;
  humidity?: number;
  windSpeed?: number;
  precipitation?: number;
  cloudCover?: number;
  uvIndex?: number;
  isDaytime: boolean;
  conditionText: string;
  conditionKind: WeatherConditionKind;
  iconUrl?: string;
  timezone?: string;
  observedAt?: string;
  source: 'google_weather' | 'open_meteo';
}

export const LICENSE_NAME = 'LICENSE NETSECUREPRO.CA';
export const CORE_ENGINE = 'GEMINI CORE V7 PRO FINAL';
export const IA_LOGIC_SIGNATURE = 'ZOUBIROU-IA-2025';
export const LICENSE_EXPORT_DATE = '2026-11-30T17:08:42.424Z';
export const LICENSE_CERTIFICATE_PATH = '/assets/aistudio/NETSECUREPRO_CA_LICENSE_766bd274.txt';
export const README_DOC_PATH = '/assets/aistudio/README_71db3490.md';
export const METADATA_JSON_PATH = '/assets/aistudio/METADATA_120fbe4b.json';

export const IA22_CERTIFICATION_METADATA = {
  module: {
    name: 'GEMINI CORE',
    version: '2.6 PRO',
    releaseTag: '2.6.0',
    namespace: 'ia22.core.cockpit.gemini',
    status: 'Publication Officielle Sceau Verifie',
    releaseDate: '2025-09-01',
    doctrine: 'IA22_LOGIC',
  },
  author: {
    fullName: 'Zoubirou Mohammed Ilyes',
    organization: 'NetSecurePro',
    email: 'milyes@netsecurepro.ca',
    orcid: '0009-0007-7571-3178',
  },
  security: {
    sealVerified: true,
    rectificationApplied: true,
    sovereigntyLevel: 'local-first',
    networkPolicy: 'restricted',
    sandbox: 'ia22.sandbox.secure.v3',
  },
  traceability: {
    sha256PackZip: 'DOIT_ETRE_CALCULE_APRES_ZIP_FINAL',
    protocol: 'SIGN_LOGIC',
    eventSchema: 'z-h202.ia',
    dataStandard: 'ISO_DOC_COMPLIANT_V1',
  },
} as const;


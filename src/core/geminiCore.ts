import {
  CORE_ENGINE,
  IA22_CERTIFICATION_METADATA,
  IA_LOGIC_SIGNATURE,
  LICENSE_NAME,
} from '../types';

export interface GeminiCoreStatus {
  verified: boolean;
  module: string;
  releaseTag: string;
  namespace: string;
  engine: string;
  license: string;
  doctrine: string;
  iaLogicSignature: string;
  protocol: string;
  eventSchema: string;
  dataStandard: string;
  sandbox: string;
  sovereigntyLevel: string;
  author: string;
  orcid: string;
  sha256Certificate?: string;
  sha256Metadata?: string;
  sha256Readme?: string;
  verifiedAt?: string;
  error?: string;
}

export const GEMINI_CORE_26_PRO = {
  fullTitle: `${IA22_CERTIFICATION_METADATA.module.name} ${IA22_CERTIFICATION_METADATA.module.version}`,
  shortTitle: 'CORE 2.6 PRO',
  releaseTag: IA22_CERTIFICATION_METADATA.module.releaseTag,
  releaseDate: IA22_CERTIFICATION_METADATA.module.releaseDate,
  namespace: IA22_CERTIFICATION_METADATA.module.namespace,
  doctrine: IA22_CERTIFICATION_METADATA.module.doctrine,
  status: IA22_CERTIFICATION_METADATA.module.status,
  engine: CORE_ENGINE,
  license: LICENSE_NAME,
  signature: IA_LOGIC_SIGNATURE,
  protocol: IA22_CERTIFICATION_METADATA.traceability.protocol,
  eventSchema: IA22_CERTIFICATION_METADATA.traceability.eventSchema,
  dataStandard: IA22_CERTIFICATION_METADATA.traceability.dataStandard,
  sandbox: IA22_CERTIFICATION_METADATA.security.sandbox,
  sovereigntyLevel: IA22_CERTIFICATION_METADATA.security.sovereigntyLevel,
} as const;

export async function verifyGeminiCorePipeline(): Promise<GeminiCoreStatus> {
  const res = await fetch('/api/verify-certificate');
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error('Server returned non-JSON response while restarting');
  }
  const data = await res.json();
  return {
    verified: Boolean(res.ok && data.verified),
    module: data.moduleVersion || GEMINI_CORE_26_PRO.fullTitle,
    releaseTag: data.releaseTag || GEMINI_CORE_26_PRO.releaseTag,
    namespace: data.namespace || GEMINI_CORE_26_PRO.namespace,
    engine: data.engine || GEMINI_CORE_26_PRO.engine,
    license: data.license || GEMINI_CORE_26_PRO.license,
    doctrine: data.doctrine || GEMINI_CORE_26_PRO.doctrine,
    iaLogicSignature: data.iaLogicSignature || GEMINI_CORE_26_PRO.signature,
    protocol: data.protocol || GEMINI_CORE_26_PRO.protocol,
    eventSchema: data.eventSchema || GEMINI_CORE_26_PRO.eventSchema,
    dataStandard: data.dataStandard || GEMINI_CORE_26_PRO.dataStandard,
    sandbox: data.sandbox || GEMINI_CORE_26_PRO.sandbox,
    sovereigntyLevel: data.sovereigntyLevel || GEMINI_CORE_26_PRO.sovereigntyLevel,
    author: data.author || IA22_CERTIFICATION_METADATA.author.fullName,
    orcid: data.orcid || IA22_CERTIFICATION_METADATA.author.orcid,
    sha256Certificate: data.sha256Certificate,
    sha256Metadata: data.sha256Metadata,
    sha256Readme: data.sha256Readme,
    verifiedAt: data.verifiedAt,
    error: data.error,
  };
}

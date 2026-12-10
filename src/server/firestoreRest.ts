import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

let cachedConfig: FirebaseAppletConfig | null = null;
export function getFirebaseServerConfig(): FirebaseAppletConfig {
  if (cachedConfig) return cachedConfig;
  const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as Partial<FirebaseAppletConfig>;
  if (!raw.projectId) {
    throw new Error('firebase-applet-config.json sem projectId.');
  }
  cachedConfig = {
    projectId: raw.projectId,
    firestoreDatabaseId: raw.firestoreDatabaseId || '(default)',
  };
  return cachedConfig;
}

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}
let certCache: CertCache | null = null;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && now < certCache.expiresAt) {
    return certCache.certs;
  }
  const res = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!res.ok) {
    throw new Error('Falha ao obter certificados públicos de autenticação Firebase.');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600_000;
  const certs = (await res.json()) as Record<string, string>;
  certCache = { certs, expiresAt: now + maxAgeMs };
  return certs;
}

export interface VerifiedFirebaseToken {
  uid: string;
  email: string;
  emailVerified: boolean;
}

function decodeBase64Url(input: string): Buffer {
  const pad = '='.repeat((4 - (input.length % 4)) % 4);
  const b64 = (input + pad).replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(b64, 'base64');
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseToken> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Token de autenticação inválido.');
  }
  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf-8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf-8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Cabeçalho do token inválido.');
  }
  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Chave de assinatura do token não reconhecida.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const sigBuf = decodeBase64Url(signatureB64);
  if (!verifier.verify(certPem, sigBuf)) {
    throw new Error('Assinatura do token inválida.');
  }

  const { projectId } = getFirebaseServerConfig();
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) {
    throw new Error('Token não pertence a este projeto.');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Emissor do token inválido.');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Identificador de usuário ausente no token.');
  }
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Sessão expirada. Entre novamente.');
  }
  if (payload.iat && payload.iat > nowSec + 300) {
    throw new Error('Token com horário inválido.');
  }

  return {
    uid: payload.sub,
    email: String(payload.email || '').toLowerCase(),
    emailVerified: payload.email_verified === true,
  };
}

export type FirestoreValue =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { stringValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

export function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { nullValue: null };
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function fromFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return null;
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('stringValue' in val) return val.stringValue;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map((v) => fromFirestoreValue(v));
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

export function toFirestoreFields(data: Record<string, unknown>): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

function getDbBaseUrl(): string {
  const { projectId, firestoreDatabaseId } = getFirebaseServerConfig();
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(firestoreDatabaseId)}`;
}

function getDocResourceName(collection: string, id: string): string {
  const { projectId, firestoreDatabaseId } = getFirebaseServerConfig();
  return `projects/${projectId}/databases/${firestoreDatabaseId}/documents/${collection}/${id}`;
}

export async function firestoreRestGetDoc(
  collection: string,
  id: string,
  bearerToken: string
): Promise<Record<string, unknown> | null> {
  const url = `${getDbBaseUrl()}/documents/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${bearerToken}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Firestore GET ${collection}/${id} falhou (${res.status}): ${body.slice(0, 200)}`);
  }
  const docJson = (await res.json()) as { fields?: Record<string, FirestoreValue> };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(docJson.fields || {})) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

export async function firestoreRestListCollection(
  collection: string,
  bearerToken: string,
  pageSize = 300
): Promise<Array<{ id: string; data: Record<string, unknown> }>> {
  const results: Array<{ id: string; data: Record<string, unknown> }> = [];
  let pageToken = '';
  do {
    const qs = new URLSearchParams({ pageSize: String(pageSize) });
    if (pageToken) qs.set('pageToken', pageToken);
    const url = `${getDbBaseUrl()}/documents/${encodeURIComponent(collection)}?${qs.toString()}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${bearerToken}` },
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Firestore LIST ${collection} falhou (${res.status}): ${body.slice(0, 200)}`);
    }
    const json = (await res.json()) as {
      documents?: Array<{ name: string; fields?: Record<string, FirestoreValue> }>;
      nextPageToken?: string;
    };
    for (const d of json.documents || []) {
      const docId = d.name.split('/').pop() || '';
      const obj: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(d.fields || {})) {
        obj[k] = fromFirestoreValue(v);
      }
      results.push({ id: docId, data: obj });
    }
    pageToken = json.nextPageToken || '';
  } while (pageToken);

  return results;
}

export async function firestoreRestCommitWrites(
  writes: Array<{ collection: string; id: string; data: Record<string, unknown> }>,
  bearerToken: string,
  onProgress?: (written: number, total: number) => void
): Promise<void> {
  const CHUNK_SIZE = 350;
  const url = `${getDbBaseUrl()}/documents:commit`;
  let written = 0;

  for (let i = 0; i < writes.length; i += CHUNK_SIZE) {
    const chunk = writes.slice(i, i + CHUNK_SIZE);
    const body = {
      writes: chunk.map((w) => ({
        update: {
          name: getDocResourceName(w.collection, w.id),
          fields: toFirestoreFields(w.data),
        },
      })),
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${bearerToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `Firestore commit lote ${i}-${i + chunk.length} falhou (${res.status}): ${errText.slice(0, 400)}`
      );
    }

    written += chunk.length;
    if (onProgress) onProgress(written, writes.length);
  }
}

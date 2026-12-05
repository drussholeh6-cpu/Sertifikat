import { createSign } from 'node:crypto';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const MIN_CHAR = 3;
const MAX_RESULTS = 10;
const MAX_BYTES = 10 * 1024 * 1024;
const MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'application/vnd.google-apps.document',
  'application/vnd.google-apps.presentation',
]);

let accessToken;
let tokenExpiresAt = 0;
let cachedFiles;
let filesCachedAt = 0;

function serviceAccount() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON belum diatur.');

  let account;
  try {
    account = JSON.parse(raw);
  } catch {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON bukan JSON yang valid.');
  }
  if (!account.client_email || !account.private_key) {
    throw new Error('Kredensial service account tidak memiliki client_email/private_key.');
  }
  return account;
}

function folderId() {
  const id = (process.env.DRIVE_FOLDER_ID || '').trim();
  if (!id) throw new Error('DRIVE_FOLDER_ID belum diatur.');
  return id;
}

function base64Url(value) {
  return Buffer.from(value).toString('base64url');
}

async function getAccessToken() {
  if (accessToken && Date.now() < tokenExpiresAt - 60_000) return accessToken;

  const account = serviceAccount();
  const now = Math.floor(Date.now() / 1000);
  const unsigned = [
    base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' })),
    base64Url(JSON.stringify({
      iss: account.client_email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })),
  ].join('.');
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  const assertion = `${unsigned}.${signer.sign(account.private_key, 'base64url')}`;
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  const result = await response.json();
  if (!response.ok || !result.access_token) {
    throw new Error(`Google token request failed (${response.status}).`);
  }

  accessToken = result.access_token;
  tokenExpiresAt = Date.now() + Number(result.expires_in || 3600) * 1000;
  return accessToken;
}

async function driveRequest(path, params, options = {}) {
  const url = new URL(`${DRIVE_API}/${path}`);
  Object.entries(params || {}).forEach(([key, value]) => url.searchParams.set(key, value));
  const response = await fetch(url, {
    ...options,
    headers: {
      authorization: `Bearer ${await getAccessToken()}`,
      ...(options.headers || {}),
    },
  });
  if (!response.ok) {
    throw new Error(`Google Drive request failed (${response.status}).`);
  }
  return response;
}

function normalize(value) {
  return String(value || '').toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function displayName(filename) {
  return String(filename || '')
    .replace(/\.(pdf|png|jpe?g)$/i, '')
    .replace(/^\s*(e-?)?(sertifikat|certificate)([\s_-]+nextar([\s_-]+vii)?)?[\s_-]+(?:[-_]\s*)?/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function listFiles() {
  if (cachedFiles && Date.now() - filesCachedAt < 5 * 60 * 1000) return cachedFiles;

  const id = folderId();
  const files = [];
  let pageToken;
  do {
    const params = {
      q: `'${id.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}' in parents and trashed = false`,
      fields: 'nextPageToken,files(id,name,mimeType,parents)',
      pageSize: '1000',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
    };
    if (pageToken) params.pageToken = pageToken;
    const response = await driveRequest('files', params);
    const result = await response.json();
    files.push(...(result.files || []));
    pageToken = result.nextPageToken;
  } while (pageToken);

  cachedFiles = files.filter((file) => MIME_TYPES.has(file.mimeType));
  filesCachedAt = Date.now();
  return cachedFiles;
}

export async function searchFiles(query) {
  const q = normalize(query);
  if (q.length < MIN_CHAR) return [];

  const files = await listFiles();
  return files
    .map((file) => ({ file, nama: displayName(file.name) }))
    .filter(({ nama }) => normalize(nama).includes(q))
    .sort((a, b) => a.nama.localeCompare(b.nama))
    .slice(0, MAX_RESULTS)
    .map(({ file, nama }) => ({
      id: file.id,
      nama,
      kategori: '',
      adaFile: true,
    }));
}

export async function downloadFile(id, nama) {
  if (!id || !nama) throw new Error('Data peserta tidak cocok. Coba cari ulang.');

  const parentId = folderId();
  const response = await driveRequest(`files/${encodeURIComponent(id)}`, {
    fields: 'id,name,mimeType,parents,size',
    supportsAllDrives: 'true',
  });
  const file = await response.json();
  if (
    !file.parents?.includes(parentId)
    || normalize(displayName(file.name)) !== normalize(nama)
  ) {
    throw new Error('Data peserta tidak cocok. Coba cari ulang.');
  }
  if (!MIME_TYPES.has(file.mimeType)) {
    throw new Error('Format file tidak didukung.');
  }
  if (Number(file.size || 0) > MAX_BYTES) {
    throw new Error('File terlalu besar (maks 10 MB).');
  }

  const exportAsPdf = file.mimeType.startsWith('application/vnd.google-apps.');
  const content = await driveRequest(
    exportAsPdf
      ? `files/${encodeURIComponent(id)}/export`
      : `files/${encodeURIComponent(id)}`,
    exportAsPdf ? { mimeType: 'application/pdf' } : { alt: 'media' },
  );
  const bytes = Buffer.from(await content.arrayBuffer());
  if (bytes.length > MAX_BYTES) throw new Error('File terlalu besar (maks 10 MB).');

  return {
    mime: exportAsPdf ? 'application/pdf' : file.mimeType,
    data: bytes.toString('base64'),
  };
}

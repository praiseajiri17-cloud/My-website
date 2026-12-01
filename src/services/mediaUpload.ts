import { getIntegrationReadiness } from './integrations';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export const MAX_IMAGE_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export type StorageBackendMode = 'browser-preview' | 'supabase-storage';

export interface StorageArchitectureInfo {
  mode: StorageBackendMode;
  persistentAcrossDevices: boolean;
  bucketName: string;
  summary: string;
}

export interface UploadedImageAsset {
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  mediaSource: 'device-upload' | 'external-url';
  storageBacked: boolean;
  storageNote: string;
}

export interface ExternalImagePreviewResult {
  valid: boolean;
  normalizedUrl?: string;
  width?: number;
  height?: number;
  contentType?: string;
  verifiedByHeader: boolean;
  error?: string;
}

export function getMediaStorageArchitecture(): StorageArchitectureInfo {
  const readiness = getIntegrationReadiness();
  if (readiness.supabaseConfigured) {
    return {
      mode: 'supabase-storage',
      persistentAcrossDevices: true,
      bucketName: 'sage-product-media',
      summary:
        'Supabase public environment configured. Ready to stream uploads to Supabase Storage once bucket upload endpoint is enabled.',
    };
  }
  return {
    mode: 'browser-preview',
    persistentAcrossDevices: false,
    bucketName: 'sage-product-media',
    summary:
      'Supabase Storage is not connected yet. Device uploads are optimized and stored in browser preview memory/localStorage until Supabase Storage integration.',
  };
}

/**
 * Validates that a local image file uses JPG, JPEG, PNG, or WEBP and fits within MAX_IMAGE_FILE_SIZE_BYTES.
 */
export function validateDeviceImageFile(file: File): { valid: boolean; error?: string } {
  const lowerName = file.name.toLowerCase();
  const hasValidExtension = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasValidMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
    file.type.toLowerCase()
  );

  if (!hasValidMime && !hasValidExtension) {
    return {
      valid: false,
      error: `"${file.name}" is not supported. Please select JPG, JPEG, PNG, or WEBP images.`,
    };
  }

  if (file.type && !hasValidMime) {
    return {
      valid: false,
      error: `"${file.name}" has unsupported type (${file.type}). Use JPG, PNG, or WEBP.`,
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: `"${file.name}" appears to be empty.`,
    };
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `"${file.name}" is ${mb} MB. Maximum file size per photograph is 8 MB.`,
    };
  }

  return { valid: true };
}

function readFileAsDataUrl(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(Math.min(85, Math.round((ev.loaded / ev.total) * 85)));
      }
    };
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error(`Unable to read "${file.name}".`));
      }
    };
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}" from device.`));
    reader.readAsDataURL(file);
  });
}

/**
 * Downscales very large phone photos gently inside browser canvas so local previews stay crisp
 * without overflowing browser storage quotas before Supabase Storage is connected.
 */
function optimizeDataUrlForPreview(
  dataUrl: string,
  mimeType: string,
  fileName: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.width <= 0 || img.height <= 0) {
        reject(new Error(`"${fileName}" has invalid image dimensions.`));
        return;
      }
      const maxDimension = 960;
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      if (scale === 1 && dataUrl.length < 180_000) {
        resolve(dataUrl);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outputMime = mimeType === 'image/png' && dataUrl.length < 250_000 ? 'image/png' : 'image/jpeg';
      resolve(canvas.toDataURL(outputMime, 0.76));
    };
    img.onerror = () =>
      reject(new Error(`"${fileName}" could not be decoded as a valid image.`));
    img.src = dataUrl;
  });
}

/**
 * Clean abstraction for device image uploads.
 * Currently processes files into browser-backed Data URL previews; swap the upload body
 * here to push directly to Supabase Storage (`supabase.storage.from('sage-product-media')`)
 * when Phase 2 storage credentials are wired.
 */
export async function uploadDeviceImageFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedImageAsset> {
  const validation = validateDeviceImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  onProgress?.(10);
  const rawDataUrl = await readFileAsDataUrl(file, onProgress);
  onProgress?.(90);
  const optimizedUrl = await optimizeDataUrlForPreview(rawDataUrl, file.type, file.name);
  onProgress?.(100);

  return {
    url: optimizedUrl,
    fileName: file.name,
    mimeType: file.type || 'image/jpeg',
    sizeBytes: file.size,
    mediaSource: 'device-upload',
    storageBacked: false,
    storageNote: 'Browser-staged preview (pending Supabase Storage upload)',
  };
}

/**
 * Checks whether a hostname targets loopback, link-local, or private network space
 * to protect future server-side URL fetching and client links against unsafe targets.
 */
export function isRestrictedNetworkHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;

  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::' ||
    host === '::1' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.home.arpa')
  ) {
    return true;
  }

  // Block IPv4 decimal / octal / hex integer aliases (e.g. 2130706433 or 0x7f000001)
  if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) {
    return true;
  }

  // Check dotted IPv4 ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b, c, d] = ipv4Match.map(Number);
    if ([a, b, c, d].some((oct) => oct > 255)) return true;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // Cloud metadata / link-local
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // Carrier-grade NAT
    if (a >= 224) return true; // Multicast / reserved
  }

  // Check private/link-local IPv6 prefixes and mapped IPv4
  if (
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('fe80') ||
    host.startsWith('::ffff:127.') ||
    host.startsWith('::ffff:10.') ||
    host.startsWith('::ffff:192.168.') ||
    host.startsWith('::ffff:169.254.')
  ) {
    return true;
  }

  return false;
}

export function validateExternalHttpsUrlSyntax(rawUrl: string): {
  valid: boolean;
  parsed?: URL;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please paste an HTTPS image link.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Enter a valid URL starting with https://' };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Only secure HTTPS links (https://...) are accepted.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: 'Links containing embedded credentials are not permitted.',
    };
  }

  if (isRestrictedNetworkHost(parsed.hostname)) {
    return {
      valid: false,
      error: 'Private, loopback, and internal network addresses are blocked.',
    };
  }

  return { valid: true, parsed };
}

/**
 * Validates an external HTTPS image URL safely before allowing confirmation:
 * 1. Enforces strict HTTPS URL syntax and blocks loopback/private/internal hosts.
 * 2. Attempts CORS HEAD/GET inspection where allowed to confirm 2xx status and raster image Content-Type.
 * 3. Verifies real raster image rendering via browser Image() decode with referrerPolicy="no-referrer".
 */
export async function validateAndPreviewExternalImageUrl(
  rawUrl: string
): Promise<ExternalImagePreviewResult> {
  const syntax = validateExternalHttpsUrlSyntax(rawUrl);
  if (!syntax.valid || !syntax.parsed) {
    return {
      valid: false,
      verifiedByHeader: false,
      error: syntax.error,
    };
  }

  const normalizedUrl = syntax.parsed.toString();
  let detectedContentType: string | undefined;
  let verifiedByHeader = false;

  // Step 1: Try CORS-aware fetch inspection when server permits
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(normalizedUrl, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        valid: false,
        verifiedByHeader: true,
        error: `Image link returned HTTP ${response.status}. Confirm the link is publicly accessible.`,
      };
    }

    const ct = (response.headers.get('content-type') || '').toLowerCase().split(';')[0].trim();
    if (ct) {
      detectedContentType = ct;
      verifiedByHeader = true;
      const isSupportedRaster =
        ct === 'image/jpeg' ||
        ct === 'image/jpg' ||
        ct === 'image/png' ||
        ct === 'image/webp' ||
        ct === 'image/avif';
      if (!isSupportedRaster) {
        return {
          valid: false,
          verifiedByHeader: true,
          contentType: ct,
          error: `Link returned "${ct}" instead of a supported JPG, PNG, or WEBP photograph.`,
        };
      }
    }
  } catch {
    // Expected for hosts without Access-Control-Allow-Origin headers; verify via browser image decode below.
  } finally {
    window.clearTimeout(timeoutId);
  }

  // Step 2: Verify real image load & pixel dimensions inside the browser
  return new Promise((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    let settled = false;

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({
        valid: false,
        verifiedByHeader,
        error: 'Timed out loading image preview from this link. Check connectivity or host.',
      });
    }, 9000);

    img.onload = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
        resolve({
          valid: false,
          verifiedByHeader,
          error: 'Link did not decode to a valid image.',
        });
        return;
      }
      resolve({
        valid: true,
        normalizedUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        contentType: detectedContentType,
        verifiedByHeader,
      });
    };

    img.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve({
        valid: false,
        verifiedByHeader,
        error:
          'Unable to load an image from this link. Verify the URL points directly to a public JPG, PNG, or WEBP image.',
      });
    };

    img.src = normalizedUrl;
  });
}

/**
 * Blueprint contract for Phase 2 secure server-side remote image import
 * (e.g. Supabase Edge Function / Express `/api/media/import-url` endpoint).
 * Server implementations must resolve DNS first, reject private/link-local IPs,
 * disable automatic redirects, enforce byte cap (<= 8 MB), verify magic bytes,
 * and upload directly to Supabase Storage without returning SSRF responses.
 */
export interface ServerSideImageImportContract {
  endpoint: '/api/media/import-url';
  method: 'POST';
  maxBytes: number;
  allowedMimeTypes: readonly string[];
  requireHttps: true;
  blockPrivateRanges: true;
  targetBucket: 'sage-product-media';
}

export const SERVER_IMAGE_IMPORT_CONTRACT: ServerSideImageImportContract = {
  endpoint: '/api/media/import-url',
  method: 'POST',
  maxBytes: MAX_IMAGE_FILE_SIZE_BYTES,
  allowedMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
  requireHttps: true,
  blockPrivateRanges: true,
  targetBucket: 'sage-product-media',
};

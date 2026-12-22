export const ADMIN_SESSION_COOKIE = "cps_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 dias

const SESSION_SALT = "cps-carreiras-admin-session-v1";

function getConfiguredPassword(): string {
  return (process.env.ADMIN_ACCESS_PASSWORD ?? "").trim();
}

function getSigningSecret(): string {
  const customSecret = (process.env.ADMIN_SESSION_SECRET ?? "").trim();
  const password = getConfiguredPassword();
  return `${customSecret}:${password}:${SESSION_SALT}`;
}

export function isAdminPasswordConfigured(): boolean {
  return getConfiguredPassword().length > 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyAdminPassword(input: string): Promise<boolean> {
  const configured = getConfiguredPassword();
  if (!configured || !input) return false;

  const [inputHash, configuredHash] = await Promise.all([
    hmacSha256Hex(SESSION_SALT, input),
    hmacSha256Hex(SESSION_SALT, configured),
  ]);
  return timingSafeEqualString(inputHash, configuredHash);
}

export async function createAdminSessionToken(): Promise<string> {
  const expiresAt = Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000;
  const payload = String(expiresAt);
  const signature = await hmacSha256Hex(getSigningSecret(), payload);
  return `${payload}.${signature}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!token || !isAdminPasswordConfigured()) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return false;
  }

  const expectedSignature = await hmacSha256Hex(getSigningSecret(), payload);
  return timingSafeEqualString(signature, expectedSignature);
}

export function isHttpsRequest(request: {
  nextUrl?: { protocol?: string };
  headers: { get(name: string): string | null };
}): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }
  return request.nextUrl?.protocol === "https:";
}

export function getAdminCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  };
}

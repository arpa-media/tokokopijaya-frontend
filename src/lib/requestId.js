// Lightweight request id generator.
// We don't need strict ULID spec; we need collision-resistant, readable, and stable per tab/session.

const KEY = "pos_request_id_seed_v1";

function rand32() {
  // crypto when available
  if (globalThis.crypto?.getRandomValues) {
    const a = new Uint32Array(1);
    globalThis.crypto.getRandomValues(a);
    return a[0];
  }
  return Math.floor(Math.random() * 0xffffffff);
}

function base32(n) {
  const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // crockford (no I/L/O/U)
  let out = "";
  for (let i = 0; i < 6; i++) {
    out = alphabet[n % 32] + out;
    n = Math.floor(n / 32);
  }
  return out;
}

export function getRequestIdSeed() {
  try {
    const existing = sessionStorage.getItem(KEY);
    if (existing) return existing;
    const seed = `${Date.now().toString(36)}-${base32(rand32())}`;
    sessionStorage.setItem(KEY, seed);
    return seed;
  } catch {
    return `${Date.now().toString(36)}-${base32(rand32())}`;
  }
}

export function makeRequestId() {
  // seed + timestamp + random
  const seed = getRequestIdSeed();
  const t = Date.now().toString(36);
  const r = base32(rand32());
  return `${seed}-${t}-${r}`.toUpperCase();
}

function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "bucket=app-uploads ttlSec=300 maxMb=10" } = {}) {
  const kv = parseKv(input);
  const bucket = kv.bucket || "app-uploads";
  const ttlSec = Number(kv.ttlSec || 300);
  const maxMb = Number(kv.maxMb || 10);
  if (!/^[a-z0-9.-]{3,63}$/.test(bucket) || ttlSec < 30 || ttlSec > 3600 || maxMb < 1 || maxMb > 500) {
    return { ok: false, error: "Check bucket name, 30 <= ttlSec <= 3600, and 1 <= maxMb <= 500." };
  }
  const lines = [
    "import crypto from \"node:crypto\";",
    "",
    `export const BUCKET_POLICY = Object.freeze({ bucket: ${JSON.stringify(bucket)}, ttlSec: ${ttlSec}, maxBytes: ${maxMb * 1024 * 1024}, sse: \"aws:kms\" });`,
    "",
    "export function buildPinnedObjectKey(tenantId, ext = \".bin\") {",
    "  const t = String(tenantId || \"\").trim();",
    "  if (!/^[A-Za-z0-9_-]{2,48}$/.test(t)) throw new Error(\"Invalid tenantId.\");",
    "  const safeExt = /^\.[a-z0-9]{1,8}$/i.test(ext) ? ext.toLowerCase() : \".bin\";",
    "  return `tenants/${t}/${crypto.randomUUID()}${safeExt}`;",
    "}",
  ];
  return { ok: true, bucket, ttlSec, maxMb, code: lines.join("\n") + "\n" };
}

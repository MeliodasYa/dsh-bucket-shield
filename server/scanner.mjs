import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".html", ".svg", ".xslt", ".xsl"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js")) return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  if (ext !== ".py") src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (ext === ".py" ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'`\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "src/s3.ts") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    const expM = /\b(?:expiresIn|ExpiresIn)\s*[:=]\s*(\d+)/.exec(code);
    if (expM && Number(expM[1]) > 3600) {
      push("BUCKET_PRESIGNED_TTL_TOO_LONG", "HIGH", i, 0,
        "Presigned URL expires in > 3600s, widening leak blast radius.",
        "Keep presigned upload/download TTLs short (e.g. 60-600s).");
    }
    if (/\bACL\s*:\s*["']public-read(?:-write)?["']/.test(code)) {
      push("BUCKET_PUBLIC_READ_OBJECT_ACL", "CRITICAL", i, 0,
        "Object ACL grants public internet read/write access.",
        "Keep buckets private and serve via short-lived presigned URLs.");
    }
    if (/\bKey\s*:\s*(?:req|request)\./.test(code)) {
      push("BUCKET_UNPINNED_USER_OBJECT_KEY", "CRITICAL", i, 0,
        "Using raw request filenames as S3 object keys allows overwriting other tenants' files.",
        "Build tenant-prefixed UUID keys via buildPinnedObjectKey().");
    }
    if (/PutObjectCommand|put_object/.test(code) && !/ServerSideEncryption/i.test(full)) {
      push("BUCKET_MISSING_SERVER_SIDE_ENCRYPTION", "MEDIUM", i, 0,
        "Object upload omits explicit ServerSideEncryption configuration.",
        "Enforce AES256 or aws:kms server-side encryption.");
    }
    if (/getSignedUrl\s*\(/.test(code) && /PutObjectCommand/.test(full) && !/ContentType|content-length-range/.test(full)) {
      push("BUCKET_PRESIGNED_PUT_UNCONSTRAINED", "HIGH", i, 0,
        "Presigned PUT lacks Content-Type or size constraints.",
        "Bind ContentType and enforce max size conditions.");
    }
  }
  return findings;
}

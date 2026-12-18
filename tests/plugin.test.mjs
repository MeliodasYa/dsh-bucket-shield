import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("Catches long presign TTL, public-read ACL, unpinned key, missing SSE & unconstrained PUT", () => {
  const dirty = `
const cmd = new PutObjectCommand({ Bucket: "b", Key: req.body.name, ACL: "public-read" });
const url = await getSignedUrl(s3, cmd, { expiresIn: 604800 });
`;
  const rules = new Set(scanText(dirty, "src/s3.ts").map((f) => f.ruleId));
  for (const r of [
    "BUCKET_UNPINNED_USER_OBJECT_KEY",
    "BUCKET_PUBLIC_READ_OBJECT_ACL",
    "BUCKET_MISSING_SERVER_SIDE_ENCRYPTION",
    "BUCKET_PRESIGNED_TTL_TOO_LONG",
    "BUCKET_PRESIGNED_PUT_UNCONSTRAINED",
  ]) {
    assert.ok(rules.has(r), r);
  }
});

test("Object key builder pins tenant prefix & rejects traversal cleanly", async () => {
  assert.equal(generate({ input: "ttlSec=99999" }).ok, false);
  const res = generate({ input: "bucket=app-uploads ttlSec=300 maxMb=10" });
  assert.equal(res.ok, true);
  assert.equal(scanText(res.code, "bucket.mjs").length, 0);

  const mod = await import("data:text/javascript," + encodeURIComponent(res.code));
  assert.match(mod.buildPinnedObjectKey("org1", ".pdf"), /^tenants\/org1\/[0-9a-f-]{36}\.pdf$/);
  assert.throws(() => mod.buildPinnedObjectKey("../root", ".pdf"));
});

test("Cordis plugin registration enforces ownerAdmission 403/200", async () => {
  const routes = []; const tools = [];
  applyPlugin({
    inject(deps, fn) {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.push(t) } });
      if (deps.includes("webServer")) fn({ connection: { admit: () => ({ peer: { principal: { kind: "owner" } } }) }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  assert.equal(tools.length, 2);
  let status = 0;
  const res = { headersSent: false, writeHead(s) { status = s; }, end() {} };
  await routes[0].handler({ url: "/dsh-bucket-shield/api/state", method: "GET" }, res, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ url: "/dsh-bucket-shield/api/state", method: "GET" }, res, { principal: { kind: "owner" } });
  assert.equal(status, 200);
});

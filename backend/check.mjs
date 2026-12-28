// Run only against a disposable integration database and loopback service.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const endpoint = "http://127.0.0.1:18089";
const secret = process.env.SMARTPLAY_SERVICE_KEY;
assert(secret);
const scope = { fetch, URL, AbortSignal };
vm.runInNewContext(
  readFileSync(new URL("../mysql-store.js", import.meta.url), "utf8"),
  scope,
);
const db = scope.learningStore({
  SMARTPLAY_BACKEND: endpoint,
  SMARTPLAY_SERVICE_KEY: secret,
});
const prefix = "tests/a_%" + crypto.randomUUID() + "/";
const key = prefix + "profile";
const bad = await fetch(endpoint + "/v1/records", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ op: "get", key }),
});
assert.equal(bad.status, 401);
assert.equal(await db.get(key), null);
const insert = () =>
  db.put(key, '{"name":"मराठी"}', { onlyIf: { etagDoesNotMatch: "*" } });
assert.equal(
  (await Promise.all([insert(), insert()])).filter(Boolean).length,
  1,
);
const obj = await db.get(key);
assert.equal((await obj.json()).name, "मराठी");
const update = () =>
  db.put(key, '{"score":3}', { onlyIf: { etagMatches: obj.etag } });
assert.equal(
  (await Promise.all([update(), update()])).filter(Boolean).length,
  1,
);
assert.equal((await (await db.get(key)).json()).score, 3);
await db.put(prefix + "course/1", "1");
await db.put(prefix + "course/2", "2");
await db.put(prefix.replace("_", "X") + "profile", "0");
const page = await db.list({ prefix, limit: 2 });
assert(page.truncated);
assert.equal(
  (await db.list({ prefix, cursor: page.cursor })).objects.length,
  1,
);
assert.equal(
  (await db.list({ prefix, delimiter: "/" })).delimitedPrefixes[0],
  prefix + "course/",
);
for (const { key } of (await db.list({ prefix })).objects) await db.delete(key);
await db.delete(prefix.replace("_", "X") + "profile");
assert.equal(await db.get(key), null);
console.log(
  "Spring/MySQL checks passed: credentials, Unicode, atomic writes, escaped prefixes, pagination and deletion",
);

// Run the bundled application through the same fetch boundary as production.
const { default: app } = await import("../dist/server/index.js");
const realFetch = global.fetch;
global.fetch = (url, init) =>
  String(url).startsWith("https://identitytoolkit.googleapis.com/")
    ? Response.json({
        users: [
          { emailVerified: true, localId: JSON.parse(init.body).idToken },
        ],
      })
    : realFetch(url, init);
const uid = "integration-" + crypto.randomUUID(),
  peer = uid + "-peer";
async function request(user, path, body) {
  const r = await app.fetch(
    new Request("https://local.test/api/" + path, {
      method: body ? "POST" : "GET",
      headers: {
        "X-SmartPlay-Token": user,
        "content-type": "application/json",
        origin: "https://local.test",
      },
      body: JSON.stringify(body),
    }),
    {
      SMARTPLAY_BACKEND: endpoint,
      SMARTPLAY_SERVICE_KEY: secret,
      FIREBASE_API_KEY: "test",
    },
  );
  assert.equal(r.status, 200);
  return r.json();
}
for (const who of [uid, peer])
  await request(who, "profile", {
    nickname: "Test",
    grade: 3,
    role: "Student",
    subject: "",
    board: "CBSE",
    consent: "on",
  });
assert.equal((await request(uid, "profile")).grade, 3);
await request(uid, "school", { action: "study", kind: "complete", id: 8003 });
assert.equal(
  (await request(uid, "school", { action: "study" })).entries[0].complete,
  true,
);
assert.equal(
  (await request(peer, "school", { action: "study" })).entries.length,
  0,
);
const { code } = await request(uid, "school", { action: "room", op: "create" });
assert(
  (await request(peer, "school", { action: "room", op: "join", code })).ready,
);
await Promise.all(
  [uid, peer].map((w) =>
    request(w, "school", {
      action: "room",
      op: "answer",
      choice: 0,
      round: 0,
      code,
    }),
  ),
);
assert.equal(
  (await request(uid, "school", { action: "room", op: "poll", code })).round,
  1,
);
console.log(
  "Bundled Worker via Spring Boot and MySQL passed student profile, progress isolation and concurrent room checks",
);

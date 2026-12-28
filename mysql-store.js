// Server-to-server adapter. Secrets never enter browser configuration.
function learningStore(env) {
  if (!env.SMARTPLAY_BACKEND && !env.SMARTPLAY_SERVICE_KEY) return env.BUCKET;
  const url = new URL("/v1/records", env.SMARTPLAY_BACKEND);
  if (
    (url.protocol !== "https:" && url.hostname !== "127.0.0.1") ||
    !env.SMARTPLAY_SERVICE_KEY
  )
    throw Error("Invalid learning service configuration");
  async function run(op, key, params = {}) {
    const r = await fetch(url, {
      method: "POST",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + env.SMARTPLAY_SERVICE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ op, key, ...params }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw Error("Learning storage unavailable");
    return r.json();
  }
  return {
    async get(key) {
      const row = await run("get", key);
      return row && { etag: row.etag, json: async () => JSON.parse(row.value) };
    },
    async put(key, value, { onlyIf } = {}) {
      const r = await run("put", key, {
        value,
        match: onlyIf?.etagMatches,
        create: onlyIf?.etagDoesNotMatch === "*",
      });
      return r.saved ? { etag: r.etag } : null;
    },
    delete: (key) => run("delete", key),
    list: ({ prefix, cursor, delimiter, limit }) =>
      run("list", prefix, { cursor, limit, directories: delimiter === "/" }),
  };
}

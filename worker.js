async function legacyPrefix(bucket, root) {
  const listing = await bucket.list({ prefix: root, delimiter: "/", limit: 2 });
  return listing.delimitedPrefixes?.length === 1 && !listing.truncated
    ? listing.delimitedPrefixes[0]
    : null;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const headers = { "Cache-Control": "private, no-store" };
    let identity;
    let prefix,
      owner = false;
    if (url.pathname.startsWith("/api/")) {
      const token = request.headers.get("X-SmartPlay-Token");
      if (!token) return new Response(null, { status: 401, headers });
      const result = await fetch(
        "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(env.FIREBASE_API_KEY),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: token }),
        },
      );
      if (!result.ok) return new Response(null, { status: 403, headers });
      identity = (await result.json()).users?.[0];
      if (!identity?.localId || identity.disabled)
        return new Response(null, { status: 403, headers });
      prefix = "firebase/" + encodeURIComponent(identity.localId) + "/";
      if (identity.emailVerified && identity.email) {
        const digest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(identity.email.toLowerCase()),
        );
        owner =
          Array.from(new Uint8Array(digest), (b) =>
            b.toString(16).padStart(2, "0"),
          ).join("") ===
          env.OWNER_EMAIL_SHA256;
      }
    }
    if (
      url.pathname.startsWith("/api/") &&
      url.pathname !== "/api/profile" &&
      !identity.emailVerified
    )
      return new Response(null, { status: 403 });
    if (url.pathname === "/api/page") {
      if (!owner) return new Response(null, { status: 403, headers });
      const key =
        ((await legacyPrefix(env.BUCKET, "learning-hub/")) ||
          "learning-hub/owner/") + "page.json";
      if (request.method === "GET") {
        const item = await env.BUCKET.get(key);
        return Response.json(item ? await item.json() : {}, { headers });
      }
      if (
        request.method !== "POST" ||
        request.headers.get("origin") !== url.origin ||
        request.headers.get("content-type") !== "application/json"
      )
        return new Response(null, { status: 403 });
      const body = await request.text();
      if (body.length > 25000) return new Response(null, { status: 413 });
      const page = JSON.parse(body);
      const valid = [
        "title",
        "welcome",
        "finished",
        "intro",
        "start",
        "subjects",
        "progress",
      ].every((k) => typeof page?.[k] === "string" && page[k].trim());
      if (
        !valid ||
        !Array.isArray(page.blocks) ||
        page.blocks.length > 20 ||
        page.blocks.some(
          (b) =>
            typeof b?.text !== "string" ||
            !b.text.trim() ||
            !["Heading", "Text", "Card", "Button"].includes(b.type) ||
            typeof b.id !== "string" ||
            typeof b.target !== "string" ||
            typeof b.color !== "string",
        )
      )
        return new Response(null, { status: 400 });
      await env.BUCKET.put(key, body);
      return Response.json({ saved: true }, { headers });
    }
    if (["/api/streak", "/api/profile", "/api/school"].includes(url.pathname)) {
      if (url.pathname !== "/api/streak") {
        const old = await legacyPrefix(env.BUCKET, "profiles/students/");
        const key =
          (old
            ? old + prefix.slice("firebase/".length)
            : "profiles/" + prefix) + "student.json";
        if (url.pathname === "/api/school") {
          const record = await env.BUCKET.get(key);
          if (!record) return new Response(null, { status: 403 });
          return school(
            request,
            env.BUCKET,
            prefix.split("/")[1],
            { ...(await record.json()), owner, accountEmail: identity.email },
            headers,
          );
        }
        if (request.method === "GET") {
          const item = await env.BUCKET.get(key);
          return Response.json(
            item ? { ...(await item.json()), owner } : null,
            { headers },
          );
        }
        if (
          request.method !== "POST" ||
          request.headers.get("origin") !== url.origin ||
          request.headers.get("content-type") !== "application/json"
        )
          return new Response(null, { status: 403 });
        const body = await request.json().catch(() => null);
        if (
          typeof body?.nickname !== "string" ||
          !body.nickname.trim() ||
          body.nickname.length > 40 ||
          ![1, 2, 3, 4, 5, 6].includes(body.grade) ||
          !["CBSE", "Maharashtra State Board"].includes(body.board) ||
          !["", "Mathematics", "Science", "English"].includes(body.subject)
        )
          return new Response(null, { status: 400 });
        const previous = await env.BUCKET.get(key);
        const role = previous
          ? (await previous.json()).role || "Student"
          : body.role || "Student";
        if (!["Student", "Parent", "Teacher"].includes(role))
          return new Response(null, { status: 400 });
        const before = previous ? await previous.json() : {};
        const extra = {};
        for (const field of role === "Student"
          ? ["age", "medium", "school", "preferences"]
          : role === "Teacher"
            ? [
                "school",
                "medium",
                "qualification",
                "experience",
                "teaches",
                "classes",
                "phone",
                "teachingBoard",
              ]
            : ["relationship", "phone", "notifications"]) {
          let v = body[field] ?? before[field] ?? "";
          if (typeof v !== "string" || v.length > 100)
            return new Response(null, { status: 400 });
          extra[field] = v.trim();
        }
        if (role === "Student" && !previous && body.consent !== "on")
          return new Response(null, { status: 400 });
        if (role === "Student" && (before.consent || body.consent === "on"))
          extra.consent = before.consent || Date.now();
        if (
          role === "Teacher" &&
          (!extra.school ||
            !extra.qualification ||
            !extra.teaches ||
            !extra.classes ||
            !extra.medium ||
            !extra.teachingBoard ||
            !/^\d{1,2}$/.test(extra.experience) ||
            Number(extra.experience) > 80)
        )
          return new Response(null, { status: 400 });
        if (role === "Parent" && !extra.relationship)
          return new Response(null, { status: 400 });
        const values = {
          ...extra,
          role,
          nickname: body.nickname.trim(),
          grade: body.grade,
          board: body.board,
          subject: body.subject,
        };
        const saved = await env.BUCKET.put(key, JSON.stringify(values), {
          onlyIf: previous
            ? { etagMatches: previous.etag }
            : { etagDoesNotMatch: "*" },
        });
        if (!saved) return new Response(null, { status: 409 });
        return Response.json({ ...values, owner }, { headers });
      }
      if (request.method === "POST") {
        if (
          request.headers.get("origin") !== url.origin ||
          request.headers.get("content-type") !== "application/json"
        )
          return new Response(null, { status: 403 });
        const { days } = await request.json();
        const today = new Date(Date.now() + 19800000)
          .toISOString()
          .slice(0, 10);
        if (
          !Array.isArray(days) ||
          days.length > 30 ||
          days.some(
            (d) =>
              typeof d !== "string" ||
              !/^20\d\d-\d\d-\d\d$/.test(d) ||
              d > today,
          )
        )
          return new Response(null, { status: 400 });
        await Promise.all(days.map((d) => env.BUCKET.put(prefix + d, "1")));
        return Response.json({ ok: true }, { headers });
      }
      const old = await legacyPrefix(env.BUCKET, "students/");
      const days = [];
      for (const path of old
        ? [prefix, old + prefix.slice("firebase/".length)]
        : [prefix]) {
        let cursor;
        do {
          const result = await env.BUCKET.list({ prefix: path, cursor });
          days.push(
            ...result.objects.map((item) => item.key.slice(path.length)),
          );
          cursor = result.truncated ? result.cursor : undefined;
        } while (cursor);
      }
      return Response.json({ signedIn: true, days }, { headers });
    }
    const asset = assets[url.pathname.startsWith("/app/") || ["", "/about", "/help", "/contact", "/privacy"].includes(url.pathname.replace(/\/$/, "")) ? "/index.html" : url.pathname];
    if (!asset) return new Response("Page not found", { status: 404 });
    return new Response(asset.content, {
      headers: { ...headers, "Content-Type": asset.type },
    });
  },
};

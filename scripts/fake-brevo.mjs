// A stand-in for api.brevo.com, for local tests of the Mailer. Records every request.
//   node scripts/fake-brevo.mjs 3399
//   MAILER_BREVO_BASE_URL=http://127.0.0.1:3399 (in .env.local), then run the dev server.
// Addresses starting with "bad4" are rejected (400); "flaky" get 503 every time.
// GET /__log returns what was received (the api-key header is never recorded); POST /__reset clears it.
import http from "node:http";

const PORT = Number(process.argv[2] ?? 3399);
let log = [];
let n = 0;

const send = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};

http
  .createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      if (req.url === "/__log") return send(res, 200, log);
      if (req.url === "/__reset") {
        log = [];
        return send(res, 200, { ok: true });
      }
      if (req.method !== "POST" || req.url !== "/v3/smtp/email") return send(res, 404, { message: "Not found" });
      if (!req.headers["api-key"]) return send(res, 401, { code: "unauthorized", message: "Key not found" });
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return send(res, 400, { code: "bad_request", message: "Invalid JSON" });
      }
      const entry = { at: new Date().toISOString(), body };
      log.push(entry);
      const to = body?.to?.[0]?.email ?? "";
      if (to.startsWith("bad4")) {
        entry.status = 400;
        return send(res, 400, { code: "invalid_parameter", message: "email is not valid in to" });
      }
      if (to.startsWith("flaky")) {
        entry.status = 503;
        return send(res, 503, { message: "Service unavailable" });
      }
      entry.status = 201;
      entry.messageId = `<fake-${++n}@smtp-relay.mailin.fr>`;
      return send(res, 201, { messageId: entry.messageId });
    });
  })
  .listen(PORT, () => console.log(`fake brevo on http://127.0.0.1:${PORT}`));

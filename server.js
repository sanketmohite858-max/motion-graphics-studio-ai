// MOTION GRAPHICS STUDIO AI — Build 0.8 SVG motion graphics and cinematic transitions
// Uses Node.js built-in modules only. No API keys are exposed to the browser.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = __dirname;
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function send(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, {
      app: "MOTION GRAPHICS STUDIO AI",
      build: "0.8",
      status: "ok",
      aiProviderConfigured: Boolean(process.env.OPENAI_API_KEY),
      aiGenerationEnabled: false,
      note: "Build 0.8 backend foundation only; live AI generation is not enabled yet."
    });
  }

  if (url.pathname.startsWith("/api/")) {
    return send(res, 501, {
      error: "not_implemented",
      message: "This API route is reserved for a future Phase 3 build. No live AI generation is available in Build 0.8"
    });
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, { error: "method_not_allowed" });
  }

  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.resolve(ROOT, "." + requested);
  if (!filePath.startsWith(ROOT + path.sep)) {
    return send(res, 403, { error: "forbidden" });
  }

  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, { error: "not_found" });
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    if (req.method === "HEAD") return res.end();
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Motion Graphics Studio AI Build 0.6 running at http://${HOST}:${PORT}`);
});

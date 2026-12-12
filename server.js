// A tiny signup app with no dependencies: static files plus one JSON endpoint.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import * as Sentry from "@sentry/node";

const db = new DatabaseSync("data/app.db");
const port = process.env.PORT || 3000;

// GET /api/users/:id/plan -> { plan: "PRO" }
function getPlan(userId) {
  const sub = db
    .prepare("SELECT plan FROM subscriptions WHERE user_id = ? AND status = 'active'")
    .get(userId);
  return { plan: sub.plan.toUpperCase() };
}

const server = createServer(async (req, res) => {
  const planMatch = req.method === "GET" && req.url.match(/^\/api\/users\/(\d+)\/plan$/);
  if (planMatch) {
    try {
      const body = getPlan(Number(planMatch[1]));
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(body));
    } catch (err) {
      Sentry.captureException(err);
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Something went wrong" }));
    }
  }

  if (req.method === "POST" && req.url === "/api/signup") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const { email, name } = JSON.parse(body || "{}");

    if (!email || !email.includes("@")) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Please enter a valid email address." }));
    }
    try {
      db.prepare("INSERT INTO users (email, name) VALUES (?, ?)").run(email, name || "");
    } catch {
      res.writeHead(409, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "That email is already registered." }));
    }
    res.writeHead(201, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }

  if (req.method === "GET" && (req.url === "/" || req.url === "/signup")) {
    const html = await readFile("public/index.html");
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(html);
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(port, () => console.log(`Signup demo on http://localhost:${port}/signup`));

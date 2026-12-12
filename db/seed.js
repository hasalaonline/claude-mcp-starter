// Creates data/app.db with a few users and subscriptions.
// Uses Node's built-in SQLite (Node 22.5+), so there is nothing to install.
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, rmSync } from "node:fs";

mkdirSync("data", { recursive: true });
rmSync("data/app.db", { force: true });

const db = new DatabaseSync("data/app.db");

db.exec(`
  CREATE TABLE users (
    id         INTEGER PRIMARY KEY,
    email      TEXT NOT NULL UNIQUE,
    name       TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE subscriptions (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id),
    plan       TEXT NOT NULL CHECK (plan IN ('free', 'pro', 'team')),
    status     TEXT NOT NULL CHECK (status IN ('active', 'cancelled')),
    started_at TEXT NOT NULL
  );
`);

const users = [
  ["ada@example.com", "Ada"],
  ["linus@example.com", "Linus"],
  ["grace@example.com", "Grace"],
  ["ken@example.com", "Ken"],
  ["margaret@example.com", "Margaret"],
];
const addUser = db.prepare("INSERT INTO users (email, name) VALUES (?, ?)");
for (const u of users) addUser.run(...u);

const subs = [
  [1, "pro", "active", "2026-09-02"],
  [2, "free", "active", "2026-10-14"],
  [3, "team", "active", "2026-08-21"],
  [4, "pro", "cancelled", "2026-07-30"],
  [5, "free", "active", "2026-11-05"],
];
const addSub = db.prepare(
  "INSERT INTO subscriptions (user_id, plan, status, started_at) VALUES (?, ?, ?, ?)"
);
for (const s of subs) addSub.run(...s);

console.log("Created data/app.db with", users.length, "users and", subs.length, "subscriptions");
db.close();

import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export const runtime = "nodejs";

const fields = {
  feedback: { name: 100, email: 254, message: 2000 },
  bulk: { company: 150, email: 254, quantity: 7, timeline: 150 },
  newsletter: { email: 254 },
} as const;

let database: DatabaseSync | undefined;

function getDatabase() {
  if (database) return database;
  const directory = resolve(/* turbopackIgnore: true */ process.env.REFILL_DATA_DIR || ".data");
  mkdirSync(directory, { recursive: true });
  const connection = new DatabaseSync(resolve(directory, "submissions.sqlite"));
  connection.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY,
      kind TEXT NOT NULL,
      email TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS newsletter_email ON submissions(email) WHERE kind = 'newsletter';
  `);
  database = connection;
  return connection;
}

export async function POST(request: Request) {
  const bytes = await request.text();
  if (bytes.length > 12000) return Response.json({ error: "Submission is too long." }, { status: 413 });

  let input: Record<string, unknown> | null;
  try {
    input = JSON.parse(bytes);
  } catch {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }
  const kind = input?.kind;
  if (typeof kind !== "string" || !Object.hasOwn(fields, kind)) {
    return Response.json({ error: "Invalid form." }, { status: 400 });
  }
  const payload: Record<string, string> = {};
  for (const [field, limit] of Object.entries(fields[kind as keyof typeof fields])) {
    const value = input?.[field];
    if (typeof value !== "string" || !value.trim() || value.trim().length > limit) {
      return Response.json({ error: "Check the required fields and try again." }, { status: 400 });
    }
    payload[field] = value.trim();
  }
  payload.email = payload.email.toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (kind === "bulk" && !/^[1-9][0-9]{0,6}$/.test(payload.quantity)) {
    return Response.json({ error: "Enter a whole number greater than zero." }, { status: 400 });
  }

  try {
    getDatabase().prepare("INSERT INTO submissions (kind, email, payload) VALUES (?, ?, ?) ON CONFLICT DO NOTHING")
      .run(kind, payload.email, JSON.stringify(payload));
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json({ error: "We couldn’t save your submission. Please try again." }, { status: 503 });
  }
}

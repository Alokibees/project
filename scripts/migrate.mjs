import { neon } from "@neondatabase/serverless";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dir = dirname(fileURLToPath(import.meta.url));
const DB = "postgresql://neondb_owner:npg_OJ6Ldcum3wzG@ep-broad-river-a1vbhv7g.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DB);

const raw = readFileSync(join(__dir, "../db/schema.sql"), "utf8");

// Remove comment lines, then split on semicolons
const statements = raw
  .split("\n")
  .filter(line => !line.trim().startsWith("--"))
  .join("\n")
  .split(";")
  .map(s => s.trim())
  .filter(s => s.length > 10);

console.log(`Found ${statements.length} statements. Running...\n`);

let ok = 0, skip = 0, fail = 0;

for (const stmt of statements) {
  try {
    await sql.query(stmt);
    ok++;
    process.stdout.write("✓ ");
  } catch (e) {
    if (e.message.includes("already exists")) {
      skip++;
      process.stdout.write("· ");
    } else {
      fail++;
      console.error(`\nFAIL: ${e.message}\n→ ${stmt.slice(0, 80)}`);
    }
  }
}

console.log(`\n\nDone: ${ok} created, ${skip} skipped (already exist), ${fail} failed.`);

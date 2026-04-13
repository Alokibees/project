import { neon, NeonQueryFunction } from "@neondatabase/serverless";

let _sql: NeonQueryFunction<false, false> | null = null;

function getDb(): NeonQueryFunction<false, false> {
  if (_sql) return _sql;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL not set in .env.local");
  _sql = neon(url);
  return _sql;
}

export const sql: NeonQueryFunction<false, false> = new Proxy(
  function () {} as unknown as NeonQueryFunction<false, false>,
  {
    apply(_t, _th, args) { return (getDb() as unknown as (...a: unknown[]) => unknown)(...args); },
    get(_t, prop) { return (getDb() as unknown as Record<string | symbol, unknown>)[prop]; },
  }
);

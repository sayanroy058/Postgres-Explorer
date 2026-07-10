export type DbConn = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl?: boolean;
};

export type PgClient = {
  query: (
    text: string,
    values?: unknown[],
  ) => Promise<{ rows: Array<Record<string, any>>; rowCount: number | null; fields?: Array<{ name: string }> }>;
  end: () => Promise<void>;
};

function timeoutError(label: string, timeoutMs: number) {
  return new Error(
    `${label} timed out after ${Math.round(timeoutMs / 1000)}s. Check SSL mode=require, database name, and provider network access.`,
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(timeoutError(label, timeoutMs)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function closeClient(client: PgClient) {
  try {
    await withTimeout(client.end(), 1_500, "Closing database connection");
  } catch {
    // Ignore close failures so a broken TCP/TLS handshake cannot keep the UI pending.
  }
}

export function quoteIdentifier(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function withClient<T>(conn: DbConn, fn: (client: PgClient) => Promise<T>, timeoutMs = 20_000): Promise<T> {
  const { Client } = await import("pg");
  const client = new Client({
    host: conn.host,
    port: conn.port,
    user: conn.user,
    password: conn.password,
    database: conn.database,
    ssl: conn.ssl ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: Math.min(timeoutMs, 12_000),
    query_timeout: timeoutMs,
    statement_timeout: timeoutMs,
    application_name: "postgres_pal",
  });
  try {
    await withTimeout(client.connect(), Math.min(timeoutMs, 12_000), "Database connection");
    return await withTimeout(fn(client), timeoutMs, "Database request");
  } finally {
    await closeClient(client);
  }
}
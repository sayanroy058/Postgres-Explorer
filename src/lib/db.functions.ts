import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { quoteIdentifier, withClient } from "./db.server";

const ConnSchema = z.object({
  host: z.string().min(1),
  port: z.coerce.number().int().positive().default(5432),
  user: z.string().min(1),
  password: z.string(),
  database: z.string().min(1),
  ssl: z.boolean().optional().default(false),
});

type Conn = z.infer<typeof ConnSchema>;

export const testConnection = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ConnSchema.parse(d))
  .handler(async ({ data }) => {
    return withClient(data, async (db) => {
      const r = await db.query('select version() as version, current_database() as database, current_user as "user"');
      return { ok: true, info: r.rows[0] };
    }, 12_000);
  });

export const listTables = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ConnSchema.parse(d))
  .handler(async ({ data }) => {
    return withClient(data, async (db) => {
      const { rows } = await db.query(`
        select table_schema, table_name
        from information_schema.tables
        where table_schema not in ('pg_catalog','information_schema')
        order by table_schema, table_name
      `);
      return rows as Array<{ table_schema: string; table_name: string }>;
    }, 15_000);
  });

export const listDatabases = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ConnSchema.parse(d))
  .handler(async ({ data }) => {
    return withClient(data, async (db) => {
      const { rows } = await db.query("select datname from pg_database where datistemplate = false order by datname");
      return rows.map((r: any) => r.datname) as string[];
    });
  });

const TableInput = ConnSchema.extend({
  schema: z.string().min(1),
  table: z.string().min(1),
  limit: z.number().int().positive().max(500).default(100),
});

export const getTableData = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => TableInput.parse(d))
  .handler(async ({ data }) => {
    return withClient(data, async (db) => {
      const cols = await db.query(
        `
        select column_name, data_type, is_nullable
        from information_schema.columns
        where table_schema = $1 and table_name = $2
        order by ordinal_position
      `,
        [data.schema, data.table],
      );
      const tableName = `${quoteIdentifier(data.schema)}.${quoteIdentifier(data.table)}`;
      const rows = await db.query(`select * from ${tableName} limit $1`, [data.limit]);
      return { columns: cols.rows, rows: rows.rows };
    });
  });

const QueryInput = ConnSchema.extend({ query: z.string().min(1) });

export const runQuery = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => QueryInput.parse(d))
  .handler(async ({ data }) => {
    return withClient(data, async (db) => {
      const started = Date.now();
      try {
        const result = await db.query(data.query);
        const rows = result.rows;
        const columns = rows.length > 0 ? Object.keys(rows[0] as object) : (result.fields ?? []).map((field) => field.name);
        return {
          ok: true as const,
          rows,
          columns,
          rowCount: rows.length,
          durationMs: Date.now() - started,
        };
      } catch (e: any) {
        return { ok: false as const, error: e?.message ?? String(e), durationMs: Date.now() - started };
      }
    });
  });

const AiInput = ConnSchema.extend({ question: z.string().min(1) });

export const aiQuery = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => AiInput.parse(d))
  .handler(async ({ data }) => {
    const { OpenAI } = await import("openai");

    const apiKey = process.env.OLLAMA_API_KEY;
    if (!apiKey) throw new Error("Missing OLLAMA_API_KEY");

    const client = new OpenAI({
      baseURL: process.env.OLLAMA_BASE_URL || "https://ollama.com/v1/",
      apiKey,
    });

    const schema = await withClient(data, async (db) => {
      const { rows } = await db.query(`
        select table_schema, table_name, column_name, data_type
        from information_schema.columns
        where table_schema not in ('pg_catalog','information_schema')
        order by table_schema, table_name, ordinal_position
        limit 2000
      `);
      return rows as Array<{ table_schema: string; table_name: string; column_name: string; data_type: string }>;
    });

    const schemaText = (() => {
      const grouped: Record<string, string[]> = {};
      for (const r of schema) {
        const key = `${r.table_schema}.${r.table_name}`;
        (grouped[key] ||= []).push(`${r.column_name} ${r.data_type}`);
      }
      return Object.entries(grouped)
        .map(([t, cols]) => `${t}(${cols.join(", ")})`)
        .join("\n");
    })();

    const chatCompletion = await client.chat.completions.create({
      model: process.env.OLLAMA_MODEL || "gemma4:31b-cloud",
      messages: [
        {
          role: "system",
          content:
            "You are a PostgreSQL expert. Given a database schema and a user question, respond with a single valid PostgreSQL query (SELECT, INSERT, UPDATE, DELETE, or DDL) that fulfills the request. Only output the raw SQL, no markdown, no explanation, no comments.",
        },
        {
          role: "user",
          content: `Schema:\n${schemaText}\n\nQuestion: ${data.question}`,
        },
      ],
    });

    let query = (chatCompletion.choices[0]?.message?.content ?? "").trim();
    query = query.replace(/^```(?:sql)?/i, "").replace(/```$/, "").trim();

    const result = await withClient(data, async (db) => {
      const rows = await db.query(query);
      const arr = rows.rows;
      return {
        rows: arr,
        columns: arr.length > 0 ? Object.keys(arr[0] as object) : (rows.fields ?? []).map((field) => field.name),
        rowCount: arr.length,
      };
    });

    return { ok: true as const, query, ...result };
  });
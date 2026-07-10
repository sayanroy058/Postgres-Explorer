import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "../server.js";
import { z } from "zod";
//#region node_modules/@tanstack/start-server-core/dist/esm/createServerRpc.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
//#endregion
//#region src/lib/db.server.ts
function timeoutError(label, timeoutMs) {
	return /* @__PURE__ */ new Error(`${label} timed out after ${Math.round(timeoutMs / 1e3)}s. Check SSL mode=require, database name, and provider network access.`);
}
async function withTimeout(promise, timeoutMs, label) {
	let timer;
	try {
		return await Promise.race([promise, new Promise((_, reject) => {
			timer = setTimeout(() => reject(timeoutError(label, timeoutMs)), timeoutMs);
		})]);
	} finally {
		if (timer) clearTimeout(timer);
	}
}
async function closeClient(client) {
	try {
		await withTimeout(client.end(), 1500, "Closing database connection");
	} catch {}
}
function quoteIdentifier(value) {
	return `"${value.replace(/"/g, "\"\"")}"`;
}
async function withClient(conn, fn, timeoutMs = 2e4) {
	const { Client } = await import("pg");
	const client = new Client({
		host: conn.host,
		port: conn.port,
		user: conn.user,
		password: conn.password,
		database: conn.database,
		ssl: conn.ssl ? { rejectUnauthorized: false } : false,
		connectionTimeoutMillis: Math.min(timeoutMs, 12e3),
		query_timeout: timeoutMs,
		statement_timeout: timeoutMs,
		application_name: "postgres_pal"
	});
	try {
		await withTimeout(client.connect(), Math.min(timeoutMs, 12e3), "Database connection");
		return await withTimeout(fn(client), timeoutMs, "Database request");
	} finally {
		await closeClient(client);
	}
}
//#endregion
//#region src/lib/db.functions.ts?tss-serverfn-split
var ConnSchema = z.object({
	host: z.string().min(1),
	port: z.coerce.number().int().positive().default(5432),
	user: z.string().min(1),
	password: z.string(),
	database: z.string().min(1),
	ssl: z.boolean().optional().default(false)
});
var testConnection_createServerFn_handler = createServerRpc({
	id: "2df93b7e26eb2051afbc603e803b10539ef9fd69d29901e9ab45d1b35ab6ee26",
	name: "testConnection",
	filename: "src/lib/db.functions.ts"
}, (opts) => testConnection.__executeServer(opts));
var testConnection = createServerFn({ method: "POST" }).inputValidator((d) => ConnSchema.parse(d)).handler(testConnection_createServerFn_handler, async ({ data }) => {
	return withClient(data, async (db) => {
		return {
			ok: true,
			info: (await db.query("select version() as version, current_database() as database, current_user as \"user\"")).rows[0]
		};
	}, 12e3);
});
var listTables_createServerFn_handler = createServerRpc({
	id: "afe69bc7e3dbdbc3e26f9690ff20ad651cdac3bdf1b5b002653afa31902f95f3",
	name: "listTables",
	filename: "src/lib/db.functions.ts"
}, (opts) => listTables.__executeServer(opts));
var listTables = createServerFn({ method: "POST" }).inputValidator((d) => ConnSchema.parse(d)).handler(listTables_createServerFn_handler, async ({ data }) => {
	return withClient(data, async (db) => {
		const { rows } = await db.query(`
        select table_schema, table_name
        from information_schema.tables
        where table_schema not in ('pg_catalog','information_schema')
        order by table_schema, table_name
      `);
		return rows;
	}, 15e3);
});
var listDatabases_createServerFn_handler = createServerRpc({
	id: "cd8afe3ec6617c20db3925c81e275fbf947cad37d2940d917b0fba5d1d945eec",
	name: "listDatabases",
	filename: "src/lib/db.functions.ts"
}, (opts) => listDatabases.__executeServer(opts));
var listDatabases = createServerFn({ method: "POST" }).inputValidator((d) => ConnSchema.parse(d)).handler(listDatabases_createServerFn_handler, async ({ data }) => {
	return withClient(data, async (db) => {
		const { rows } = await db.query("select datname from pg_database where datistemplate = false order by datname");
		return rows.map((r) => r.datname);
	});
});
var TableInput = ConnSchema.extend({
	schema: z.string().min(1),
	table: z.string().min(1),
	limit: z.number().int().positive().max(500).default(100)
});
var getTableData_createServerFn_handler = createServerRpc({
	id: "ed6e4ce2e43c9f848343df32fe658627bffea4017a985f16a29c3b7ee7618e4f",
	name: "getTableData",
	filename: "src/lib/db.functions.ts"
}, (opts) => getTableData.__executeServer(opts));
var getTableData = createServerFn({ method: "POST" }).inputValidator((d) => TableInput.parse(d)).handler(getTableData_createServerFn_handler, async ({ data }) => {
	return withClient(data, async (db) => {
		const cols = await db.query(`
        select column_name, data_type, is_nullable
        from information_schema.columns
        where table_schema = $1 and table_name = $2
        order by ordinal_position
      `, [data.schema, data.table]);
		const tableName = `${quoteIdentifier(data.schema)}.${quoteIdentifier(data.table)}`;
		const rows = await db.query(`select * from ${tableName} limit $1`, [data.limit]);
		return {
			columns: cols.rows,
			rows: rows.rows
		};
	});
});
var QueryInput = ConnSchema.extend({ query: z.string().min(1) });
var runQuery_createServerFn_handler = createServerRpc({
	id: "bcc98e09c266e6d562ba49183f77ca6e72533186d4fc7ed01031072cb651bf6b",
	name: "runQuery",
	filename: "src/lib/db.functions.ts"
}, (opts) => runQuery.__executeServer(opts));
var runQuery = createServerFn({ method: "POST" }).inputValidator((d) => QueryInput.parse(d)).handler(runQuery_createServerFn_handler, async ({ data }) => {
	return withClient(data, async (db) => {
		const started = Date.now();
		try {
			const result = await db.query(data.query);
			const rows = result.rows;
			return {
				ok: true,
				rows,
				columns: rows.length > 0 ? Object.keys(rows[0]) : (result.fields ?? []).map((field) => field.name),
				rowCount: rows.length,
				durationMs: Date.now() - started
			};
		} catch (e) {
			return {
				ok: false,
				error: e?.message ?? String(e),
				durationMs: Date.now() - started
			};
		}
	});
});
var AiInput = ConnSchema.extend({ question: z.string().min(1) });
var aiQuery_createServerFn_handler = createServerRpc({
	id: "cad189b07628b1cb18fc475af78e5c04005da23e47f1a9a0c581f9d5211e8f0e",
	name: "aiQuery",
	filename: "src/lib/db.functions.ts"
}, (opts) => aiQuery.__executeServer(opts));
var aiQuery = createServerFn({ method: "POST" }).inputValidator((d) => AiInput.parse(d)).handler(aiQuery_createServerFn_handler, async ({ data }) => {
	const { OpenAI } = await import("openai");
	const apiKey = process.env.OLLAMA_API_KEY;
	if (!apiKey) throw new Error("Missing OLLAMA_API_KEY");
	const client = new OpenAI({
		baseURL: process.env.OLLAMA_BASE_URL || "https://ollama.com/v1/",
		apiKey
	});
	const schema = await withClient(data, async (db) => {
		const { rows } = await db.query(`
        select table_schema, table_name, column_name, data_type
        from information_schema.columns
        where table_schema not in ('pg_catalog','information_schema')
        order by table_schema, table_name, ordinal_position
        limit 2000
      `);
		return rows;
	});
	const schemaText = (() => {
		const grouped = {};
		for (const r of schema) {
			const key = `${r.table_schema}.${r.table_name}`;
			(grouped[key] ||= []).push(`${r.column_name} ${r.data_type}`);
		}
		return Object.entries(grouped).map(([t, cols]) => `${t}(${cols.join(", ")})`).join("\n");
	})();
	let query = ((await client.chat.completions.create({
		model: process.env.OLLAMA_MODEL || "gemma4:31b-cloud",
		messages: [{
			role: "system",
			content: "You are a PostgreSQL expert. Given a database schema and a user question, respond with a single valid PostgreSQL query (SELECT, INSERT, UPDATE, DELETE, or DDL) that fulfills the request. Only output the raw SQL, no markdown, no explanation, no comments."
		}, {
			role: "user",
			content: `Schema:\n${schemaText}\n\nQuestion: ${data.question}`
		}]
	})).choices[0]?.message?.content ?? "").trim();
	query = query.replace(/^```(?:sql)?/i, "").replace(/```$/, "").trim();
	const result = await withClient(data, async (db) => {
		const rows = await db.query(query);
		const arr = rows.rows;
		return {
			rows: arr,
			columns: arr.length > 0 ? Object.keys(arr[0]) : (rows.fields ?? []).map((field) => field.name),
			rowCount: arr.length
		};
	});
	return {
		ok: true,
		query,
		...result
	};
});
//#endregion
export { aiQuery_createServerFn_handler, getTableData_createServerFn_handler, listDatabases_createServerFn_handler, listTables_createServerFn_handler, runQuery_createServerFn_handler, testConnection_createServerFn_handler };

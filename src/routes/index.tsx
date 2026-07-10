import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { toast, Toaster } from "sonner";
import {
  Database,
  Table as TableIcon,
  Play,
  Sparkles,
  LogOut,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  testConnection,
  listTables,
  getTableData,
  runQuery,
  aiQuery,
} from "@/lib/db.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/")({
  component: App,
});

type Conn = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl: boolean;
};

type TableRef = { table_schema: string; table_name: string };

type QueryResult = {
  ok: boolean;
  rows?: Record<string, unknown>[];
  columns?: string[];
  rowCount?: number;
  durationMs?: number;
  error?: string;
  query?: string;
};

const STORAGE_KEY = "pg-explorer-conn";
const REMEMBER_KEY = "pg-explorer-remember";

function timeoutMessage(seconds: number) {
  return `Connection timed out after ${seconds}s. For Aiven, keep SSL on, use the exact database name from the console, and confirm external access is allowed.`;
}

async function withUiTimeout<T>(promise: Promise<T>, seconds: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(timeoutMessage(seconds))), seconds * 1000);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getErrorMessage(err: unknown, fallback: string) {
  return err instanceof Error ? err.message : fallback;
}

function App() {
  const [conn, setConn] = useState<Conn | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
      if (raw) setConn(JSON.parse(raw));
    } catch {}
  }, []);

  const handleConnect = (c: Conn, remember: boolean) => {
    setConn(c);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
      const store = remember ? localStorage : sessionStorage;
      store.setItem(STORAGE_KEY, JSON.stringify(c));
      localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0");
    } catch {}
  };

  const handleDisconnect = () => {
    setConn(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  if (!hydrated) return null;

  return (
    <>
      <Toaster richColors position="top-right" />
      {conn ? (
        <Explorer conn={conn} onDisconnect={handleDisconnect} />
      ) : (
        <ConnectForm onConnect={handleConnect} />
      )}
    </>
  );
}

function ConnectForm({ onConnect }: { onConnect: (c: Conn, remember: boolean) => void }) {
  const test = useServerFn(testConnection);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remember, setRemember] = useState(false);
  const [form, setForm] = useState<Conn>({
    host: "",
    port: 5432,
    user: "postgres",
    password: "",
    database: "postgres",
    ssl: true,
  });

  useEffect(() => {
    try {
      setRemember(localStorage.getItem(REMEMBER_KEY) === "1");
    } catch {}
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const r = await withUiTimeout(test({ data: form }), 15);
      toast.success(`Connected to ${(r as any).info.database}`);
      onConnect(form, remember);
    } catch (err: unknown) {
      const message = getErrorMessage(err, "Connection failed");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-accent/40">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Postgres Explorer</h1>
            <p className="text-sm text-muted-foreground">Connect to your database</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="host">Host</Label>
              <Input
                id="host"
                value={form.host}
                onChange={(e) => setForm({ ...form, host: e.target.value })}
                placeholder="db.example.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                value={form.port}
                onChange={(e) => setForm({ ...form, port: Number(e.target.value) })}
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="database">Database</Label>
            <Input
              id="database"
              value={form.database}
              onChange={(e) => setForm({ ...form, database: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="user">Username</Label>
            <Input
              id="user"
              value={form.user}
              onChange={(e) => setForm({ ...form, user: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <Label htmlFor="ssl" className="cursor-pointer">Use SSL</Label>
              <p className="text-xs text-muted-foreground">Required for most cloud providers</p>
            </div>
            <Switch
              id="ssl"
              checked={form.ssl}
              onCheckedChange={(v) => setForm({ ...form, ssl: v })}
            />
          </div>
          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <Label htmlFor="remember" className="cursor-pointer">Remember me</Label>
              <p className="text-xs text-muted-foreground">Keep credentials saved on this device</p>
            </div>
            <Switch
              id="remember"
              checked={remember}
              onCheckedChange={setRemember}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Database className="w-4 h-4 mr-2" />}
            Connect
          </Button>
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <p className="text-xs text-muted-foreground text-center">
            {remember
              ? "Credentials are saved in this browser until you disconnect."
              : "Credentials are kept in your browser session and sent per request."}
          </p>
        </form>
      </Card>
    </div>
  );
}

function Explorer({ conn, onDisconnect }: { conn: Conn; onDisconnect: () => void }) {
  const list = useServerFn(listTables);
  const [tables, setTables] = useState<TableRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<TableRef | null>(null);
  const [filter, setFilter] = useState("");
  const [tab, setTab] = useState("browse");

  const load = async () => {
    setLoading(true);
    try {
      const rows = (await withUiTimeout(list({ data: conn }), 20)) as TableRef[];
      setTables(rows);
      if (rows.length > 0 && !selected) setSelected(rows[0]);
    } catch (e: unknown) {
      toast.error(getErrorMessage(e, "Failed to load tables"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () =>
      tables.filter((t) =>
        `${t.table_schema}.${t.table_name}`.toLowerCase().includes(filter.toLowerCase()),
      ),
    [tables, filter],
  );

  return (
    <div className="h-screen flex flex-col bg-background">
      <header className="flex items-center justify-between px-4 h-14 border-b bg-card">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          <span className="font-semibold">Postgres Explorer</span>
          <span className="text-sm text-muted-foreground ml-3">
            {conn.user}@{conn.host}:{conn.port}/{conn.database}
          </span>
        </div>
        <Button variant="ghost" size="sm" onClick={onDisconnect}>
          <LogOut className="w-4 h-4 mr-2" /> Disconnect
        </Button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-72 border-r bg-card flex flex-col">
          <div className="p-3 border-b flex gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter tables"
                className="pl-8 h-9"
              />
            </div>
            <Button variant="ghost" size="icon" onClick={load} className="h-9 w-9">
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-0.5">
              {loading && tables.length === 0 && (
                <div className="text-sm text-muted-foreground p-3">Loading…</div>
              )}
              {!loading && filtered.length === 0 && (
                <div className="text-sm text-muted-foreground p-3">No tables</div>
              )}
              {filtered.map((t) => {
                const active = selected && selected.table_schema === t.table_schema && selected.table_name === t.table_name;
                return (
                  <button
                    key={`${t.table_schema}.${t.table_name}`}
                    onClick={() => {
                      setSelected(t);
                      setTab("browse");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-md text-sm flex items-center gap-2 transition-colors ${
                      active ? "bg-primary/10 text-primary" : "hover:bg-accent"
                    }`}
                  >
                    <TableIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      <span className="text-muted-foreground">{t.table_schema}.</span>
                      {t.table_name}
                    </span>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </aside>

        <main className="flex-1 overflow-hidden flex flex-col">
          <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col">
            <div className="px-4 pt-3 border-b bg-card">
              <TabsList>
                <TabsTrigger value="browse">
                  <TableIcon className="w-3.5 h-3.5 mr-1.5" /> Browse
                </TabsTrigger>
                <TabsTrigger value="sql">
                  <Play className="w-3.5 h-3.5 mr-1.5" /> SQL
                </TabsTrigger>
                <TabsTrigger value="ai">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Ask AI
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="browse" className="flex-1 overflow-hidden m-0">
              <BrowsePane conn={conn} table={selected} />
            </TabsContent>
            <TabsContent value="sql" className="flex-1 overflow-hidden m-0">
              <SqlPane conn={conn} />
            </TabsContent>
            <TabsContent value="ai" className="flex-1 overflow-hidden m-0">
              <AiPane conn={conn} />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}

function BrowsePane({ conn, table }: { conn: Conn; table: TableRef | null }) {
  const fetchTable = useServerFn(getTableData);
  const [data, setData] = useState<{ columns: any[]; rows: any[] } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!table) return;
    setLoading(true);
    setData(null);
    withUiTimeout(fetchTable({
      data: { ...conn, schema: table.table_schema, table: table.table_name, limit: 100 },
    }), 25)
      .then((r: any) => setData(r))
      .catch((e: unknown) => toast.error(getErrorMessage(e, "Failed to load rows")))
      .finally(() => setLoading(false));
  }, [table, conn, fetchTable]);

  if (!table) return <div className="p-8 text-muted-foreground">Select a table.</div>;
  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-2 border-b bg-muted/30 text-sm">
        <span className="font-medium">{table.table_schema}.{table.table_name}</span>
        {data && (
          <span className="text-muted-foreground ml-3">
            {data.rows.length} rows · {data.columns.length} columns
          </span>
        )}
      </div>
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="p-8 flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading…
          </div>
        ) : data ? (
          <ResultsTable rows={data.rows} columns={data.columns.map((c: any) => c.column_name)} />
        ) : null}
      </div>
    </div>
  );
}

function SqlPane({ conn }: { conn: Conn }) {
  const run = useServerFn(runQuery);
  const [query, setQuery] = useState("SELECT NOW();");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);

  const execute = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const r = (await withUiTimeout(run({ data: { ...conn, query } }), 30)) as QueryResult;
      setResult(r);
      if (!r.ok) toast.error(r.error ?? "Query failed");
    } catch (e: unknown) {
      toast.error(getErrorMessage(e, "Failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b bg-muted/20">
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Write your SQL query…"
          className="font-mono text-sm min-h-32 resize-none bg-card"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              execute();
            }
          }}
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Cmd/Ctrl + Enter to run</span>
          <Button onClick={execute} disabled={loading} size="sm">
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
            Run
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {result?.ok && (
          <>
            <div className="px-4 py-2 border-b text-xs text-muted-foreground bg-muted/30">
              {result.rowCount} rows · {result.durationMs}ms
            </div>
            <ResultsTable rows={result.rows ?? []} columns={result.columns ?? []} />
          </>
        )}
        {result && !result.ok && (
          <div className="p-4 m-4 rounded-md bg-destructive/10 text-destructive text-sm font-mono whitespace-pre-wrap">
            {result.error}
          </div>
        )}
      </div>
    </div>
  );
}

function AiPane({ conn }: { conn: Conn }) {
  const ask = useServerFn(aiQuery);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const r = (await withUiTimeout(ask({ data: { ...conn, question } }), 45)) as QueryResult;
      setResult(r);
      if (!r.ok) toast.error(r.error ?? "AI query failed");
    } catch (e: unknown) {
      toast.error(getErrorMessage(e, "Failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b bg-muted/20">
        <div className="flex gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question in plain English (e.g. 'top 10 customers by revenue')"
            onKeyDown={(e) => e.key === "Enter" && !loading && submit()}
          />
          <Button onClick={submit} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            Ask
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {result?.query && (
          <div className="p-3 border-b bg-card">
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Generated SQL</div>
            <pre className="text-sm font-mono whitespace-pre-wrap text-foreground">{result.query}</pre>
          </div>
        )}
        {result?.ok && (
          <>
            <div className="px-4 py-2 border-b text-xs text-muted-foreground bg-muted/30">
              {result.rowCount} rows
            </div>
            <ResultsTable rows={result.rows ?? []} columns={result.columns ?? []} />
          </>
        )}
        {result && !result.ok && (
          <div className="p-4 m-4 rounded-md bg-destructive/10 text-destructive text-sm font-mono whitespace-pre-wrap">
            {result.error}
          </div>
        )}
      </div>
    </div>
  );
}

function ResultsTable({ rows, columns }: { rows: Record<string, unknown>[]; columns: string[] }) {
  if (rows.length === 0) {
    return <div className="p-8 text-sm text-muted-foreground">No rows returned.</div>;
  }
  return (
    <table className="w-full text-sm">
      <thead className="sticky top-0 bg-card border-b">
        <tr>
          {columns.map((c) => (
            <th key={c} className="text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b hover:bg-accent/40">
            {columns.map((c) => {
              const v = row[c];
              const s = v === null || v === undefined
                ? ""
                : typeof v === "object"
                ? JSON.stringify(v)
                : String(v);
              return (
                <td key={c} className="px-3 py-1.5 whitespace-nowrap max-w-md truncate font-mono text-xs">
                  {v === null ? <span className="text-muted-foreground italic">null</span> : s}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
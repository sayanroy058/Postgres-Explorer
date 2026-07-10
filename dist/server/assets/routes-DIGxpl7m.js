import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "../server.js";
import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { isRedirect, useRouter } from "@tanstack/react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { z } from "zod";
import { Toaster, toast } from "sonner";
import { Database, Loader2, LogOut, Play, RefreshCw, Search, Sparkles, Table } from "lucide-react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as LabelPrimitive from "@radix-ui/react-label";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import * as SwitchPrimitives from "@radix-ui/react-switch";
//#region node_modules/@tanstack/react-start/dist/esm/useServerFn.js
function useServerFn(serverFn) {
	const router = useRouter();
	return React.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
//#endregion
//#region node_modules/@tanstack/start-server-core/dist/esm/createSsrRpc.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
//#endregion
//#region src/lib/db.functions.ts
var ConnSchema = z.object({
	host: z.string().min(1),
	port: z.coerce.number().int().positive().default(5432),
	user: z.string().min(1),
	password: z.string(),
	database: z.string().min(1),
	ssl: z.boolean().optional().default(false)
});
var testConnection = createServerFn({ method: "POST" }).inputValidator((d) => ConnSchema.parse(d)).handler(createSsrRpc("2df93b7e26eb2051afbc603e803b10539ef9fd69d29901e9ab45d1b35ab6ee26"));
var listTables = createServerFn({ method: "POST" }).inputValidator((d) => ConnSchema.parse(d)).handler(createSsrRpc("afe69bc7e3dbdbc3e26f9690ff20ad651cdac3bdf1b5b002653afa31902f95f3"));
createServerFn({ method: "POST" }).inputValidator((d) => ConnSchema.parse(d)).handler(createSsrRpc("cd8afe3ec6617c20db3925c81e275fbf947cad37d2940d917b0fba5d1d945eec"));
var TableInput = ConnSchema.extend({
	schema: z.string().min(1),
	table: z.string().min(1),
	limit: z.number().int().positive().max(500).default(100)
});
var getTableData = createServerFn({ method: "POST" }).inputValidator((d) => TableInput.parse(d)).handler(createSsrRpc("ed6e4ce2e43c9f848343df32fe658627bffea4017a985f16a29c3b7ee7618e4f"));
var QueryInput = ConnSchema.extend({ query: z.string().min(1) });
var runQuery = createServerFn({ method: "POST" }).inputValidator((d) => QueryInput.parse(d)).handler(createSsrRpc("bcc98e09c266e6d562ba49183f77ca6e72533186d4fc7ed01031072cb651bf6b"));
var AiInput = ConnSchema.extend({ question: z.string().min(1) });
var aiQuery = createServerFn({ method: "POST" }).inputValidator((d) => AiInput.parse(d)).handler(createSsrRpc("cad189b07628b1cb18fc475af78e5c04005da23e47f1a9a0c581f9d5211e8f0e"));
//#endregion
//#region src/lib/utils.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
//#endregion
//#region src/components/ui/button.tsx
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
			destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
			outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
			secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-9 px-4 py-2",
			sm: "h-8 rounded-md px-3 text-xs",
			lg: "h-10 rounded-md px-8",
			icon: "h-9 w-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ jsx(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
//#endregion
//#region src/components/ui/input.tsx
var Input = React.forwardRef(({ className, type, ...props }, ref) => {
	return /* @__PURE__ */ jsx("input", {
		type,
		className: cn("flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm", className),
		ref,
		...props
	});
});
Input.displayName = "Input";
//#endregion
//#region src/components/ui/label.tsx
var labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70");
var Label = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(LabelPrimitive.Root, {
	ref,
	className: cn(labelVariants(), className),
	...props
}));
Label.displayName = LabelPrimitive.Root.displayName;
//#endregion
//#region src/components/ui/card.tsx
var Card = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("rounded-xl border bg-card text-card-foreground shadow", className),
	...props
}));
Card.displayName = "Card";
var CardHeader = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("flex flex-col space-y-1.5 p-6", className),
	...props
}));
CardHeader.displayName = "CardHeader";
var CardTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("font-semibold leading-none tracking-tight", className),
	...props
}));
CardTitle.displayName = "CardTitle";
var CardDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
CardDescription.displayName = "CardDescription";
var CardContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("p-6 pt-0", className),
	...props
}));
CardContent.displayName = "CardContent";
var CardFooter = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("flex items-center p-6 pt-0", className),
	...props
}));
CardFooter.displayName = "CardFooter";
//#endregion
//#region src/components/ui/tabs.tsx
var Tabs = TabsPrimitive.Root;
var TabsList = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(TabsPrimitive.List, {
	ref,
	className: cn("inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground", className),
	...props
}));
TabsList.displayName = TabsPrimitive.List.displayName;
var TabsTrigger = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(TabsPrimitive.Trigger, {
	ref,
	className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow", className),
	...props
}));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;
var TabsContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(TabsPrimitive.Content, {
	ref,
	className: cn("mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className),
	...props
}));
TabsContent.displayName = TabsPrimitive.Content.displayName;
//#endregion
//#region src/components/ui/textarea.tsx
var Textarea = React.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ jsx("textarea", {
		className: cn("flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm", className),
		ref,
		...props
	});
});
Textarea.displayName = "Textarea";
//#endregion
//#region src/components/ui/scroll-area.tsx
var ScrollArea = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(ScrollAreaPrimitive.Root, {
	ref,
	className: cn("relative overflow-hidden", className),
	...props,
	children: [
		/* @__PURE__ */ jsx(ScrollAreaPrimitive.Viewport, {
			className: "h-full w-full rounded-[inherit]",
			children
		}),
		/* @__PURE__ */ jsx(ScrollBar, {}),
		/* @__PURE__ */ jsx(ScrollAreaPrimitive.Corner, {})
	]
}));
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName;
var ScrollBar = React.forwardRef(({ className, orientation = "vertical", ...props }, ref) => /* @__PURE__ */ jsx(ScrollAreaPrimitive.ScrollAreaScrollbar, {
	ref,
	orientation,
	className: cn("flex touch-none select-none transition-colors", orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent p-[1px]", orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent p-[1px]", className),
	...props,
	children: /* @__PURE__ */ jsx(ScrollAreaPrimitive.ScrollAreaThumb, { className: "relative flex-1 rounded-full bg-border" })
}));
ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName;
//#endregion
//#region src/components/ui/switch.tsx
var Switch = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(SwitchPrimitives.Root, {
	className: cn("peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input", className),
	...props,
	ref,
	children: /* @__PURE__ */ jsx(SwitchPrimitives.Thumb, { className: cn("pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0") })
}));
Switch.displayName = SwitchPrimitives.Root.displayName;
//#endregion
//#region src/routes/index.tsx?tsr-split=component
var STORAGE_KEY = "pg-explorer-conn";
var REMEMBER_KEY = "pg-explorer-remember";
function timeoutMessage(seconds) {
	return `Connection timed out after ${seconds}s. For Aiven, keep SSL on, use the exact database name from the console, and confirm external access is allowed.`;
}
async function withUiTimeout(promise, seconds) {
	let timer;
	try {
		return await Promise.race([promise, new Promise((_, reject) => {
			timer = setTimeout(() => reject(new Error(timeoutMessage(seconds))), seconds * 1e3);
		})]);
	} finally {
		if (timer) clearTimeout(timer);
	}
}
function getErrorMessage(err, fallback) {
	return err instanceof Error ? err.message : fallback;
}
function App() {
	const [conn, setConn] = useState(null);
	const [hydrated, setHydrated] = useState(false);
	useEffect(() => {
		setHydrated(true);
		try {
			const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
			if (raw) setConn(JSON.parse(raw));
		} catch {}
	}, []);
	const handleConnect = (c, remember) => {
		setConn(c);
		try {
			sessionStorage.removeItem(STORAGE_KEY);
			localStorage.removeItem(STORAGE_KEY);
			(remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(c));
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Toaster, {
		richColors: true,
		position: "top-right"
	}), conn ? /* @__PURE__ */ jsx(Explorer, {
		conn,
		onDisconnect: handleDisconnect
	}) : /* @__PURE__ */ jsx(ConnectForm, { onConnect: handleConnect })] });
}
function ConnectForm({ onConnect }) {
	const test = useServerFn(testConnection);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [remember, setRemember] = useState(false);
	const [form, setForm] = useState({
		host: "",
		port: 5432,
		user: "postgres",
		password: "",
		database: "postgres",
		ssl: true
	});
	useEffect(() => {
		try {
			setRemember(localStorage.getItem(REMEMBER_KEY) === "1");
		} catch {}
	}, []);
	const submit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError(null);
		try {
			const r = await withUiTimeout(test({ data: form }), 15);
			toast.success(`Connected to ${r.info.database}`);
			onConnect(form, remember);
		} catch (err) {
			const message = getErrorMessage(err, "Connection failed");
			setError(message);
			toast.error(message);
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ jsx("div", {
		className: "min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-accent/40",
		children: /* @__PURE__ */ jsxs(Card, {
			className: "w-full max-w-md p-8 shadow-lg",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-3 mb-6",
				children: [/* @__PURE__ */ jsx("div", {
					className: "p-2 rounded-lg bg-primary/10 text-primary",
					children: /* @__PURE__ */ jsx(Database, { className: "w-6 h-6" })
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "text-xl font-semibold",
					children: "Postgres Explorer"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm text-muted-foreground",
					children: "Connect to your database"
				})] })]
			}), /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-3 gap-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "col-span-2 space-y-1.5",
							children: [/* @__PURE__ */ jsx(Label, {
								htmlFor: "host",
								children: "Host"
							}), /* @__PURE__ */ jsx(Input, {
								id: "host",
								value: form.host,
								onChange: (e) => setForm({
									...form,
									host: e.target.value
								}),
								placeholder: "db.example.com",
								required: true
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ jsx(Label, {
								htmlFor: "port",
								children: "Port"
							}), /* @__PURE__ */ jsx(Input, {
								id: "port",
								type: "number",
								value: form.port,
								onChange: (e) => setForm({
									...form,
									port: Number(e.target.value)
								}),
								required: true
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "database",
							children: "Database"
						}), /* @__PURE__ */ jsx(Input, {
							id: "database",
							value: form.database,
							onChange: (e) => setForm({
								...form,
								database: e.target.value
							}),
							required: true
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "user",
							children: "Username"
						}), /* @__PURE__ */ jsx(Input, {
							id: "user",
							value: form.user,
							onChange: (e) => setForm({
								...form,
								user: e.target.value
							}),
							required: true
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "password",
							children: "Password"
						}), /* @__PURE__ */ jsx(Input, {
							id: "password",
							type: "password",
							value: form.password,
							onChange: (e) => setForm({
								...form,
								password: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between rounded-md border p-3",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "ssl",
							className: "cursor-pointer",
							children: "Use SSL"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-muted-foreground",
							children: "Required for most cloud providers"
						})] }), /* @__PURE__ */ jsx(Switch, {
							id: "ssl",
							checked: form.ssl,
							onCheckedChange: (v) => setForm({
								...form,
								ssl: v
							})
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between rounded-md border p-3",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: "remember",
							className: "cursor-pointer",
							children: "Remember me"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-muted-foreground",
							children: "Keep credentials saved on this device"
						})] }), /* @__PURE__ */ jsx(Switch, {
							id: "remember",
							checked: remember,
							onCheckedChange: setRemember
						})]
					}),
					/* @__PURE__ */ jsxs(Button, {
						type: "submit",
						className: "w-full",
						disabled: loading,
						children: [loading ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ jsx(Database, { className: "w-4 h-4 mr-2" }), "Connect"]
					}),
					error && /* @__PURE__ */ jsx("div", {
						className: "rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive",
						children: error
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-muted-foreground text-center",
						children: remember ? "Credentials are saved in this browser until you disconnect." : "Credentials are kept in your browser session and sent per request."
					})
				]
			})]
		})
	});
}
function Explorer({ conn, onDisconnect }) {
	const list = useServerFn(listTables);
	const [tables, setTables] = useState([]);
	const [loading, setLoading] = useState(true);
	const [selected, setSelected] = useState(null);
	const [filter, setFilter] = useState("");
	const [tab, setTab] = useState("browse");
	const load = async () => {
		setLoading(true);
		try {
			const rows = await withUiTimeout(list({ data: conn }), 20);
			setTables(rows);
			if (rows.length > 0 && !selected) setSelected(rows[0]);
		} catch (e) {
			toast.error(getErrorMessage(e, "Failed to load tables"));
		} finally {
			setLoading(false);
		}
	};
	useEffect(() => {
		load();
	}, []);
	const filtered = useMemo(() => tables.filter((t) => `${t.table_schema}.${t.table_name}`.toLowerCase().includes(filter.toLowerCase())), [tables, filter]);
	return /* @__PURE__ */ jsxs("div", {
		className: "h-screen flex flex-col bg-background",
		children: [/* @__PURE__ */ jsxs("header", {
			className: "flex items-center justify-between px-4 h-14 border-b bg-card",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ jsx(Database, { className: "w-5 h-5 text-primary" }),
					/* @__PURE__ */ jsx("span", {
						className: "font-semibold",
						children: "Postgres Explorer"
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "text-sm text-muted-foreground ml-3",
						children: [
							conn.user,
							"@",
							conn.host,
							":",
							conn.port,
							"/",
							conn.database
						]
					})
				]
			}), /* @__PURE__ */ jsxs(Button, {
				variant: "ghost",
				size: "sm",
				onClick: onDisconnect,
				children: [/* @__PURE__ */ jsx(LogOut, { className: "w-4 h-4 mr-2" }), " Disconnect"]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex-1 flex overflow-hidden",
			children: [/* @__PURE__ */ jsxs("aside", {
				className: "w-72 border-r bg-card flex flex-col",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "p-3 border-b flex gap-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "relative flex-1",
						children: [/* @__PURE__ */ jsx(Search, { className: "w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ jsx(Input, {
							value: filter,
							onChange: (e) => setFilter(e.target.value),
							placeholder: "Filter tables",
							className: "pl-8 h-9"
						})]
					}), /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "icon",
						onClick: load,
						className: "h-9 w-9",
						children: /* @__PURE__ */ jsx(RefreshCw, { className: `w-4 h-4 ${loading ? "animate-spin" : ""}` })
					})]
				}), /* @__PURE__ */ jsx(ScrollArea, {
					className: "flex-1",
					children: /* @__PURE__ */ jsxs("div", {
						className: "p-2 space-y-0.5",
						children: [
							loading && tables.length === 0 && /* @__PURE__ */ jsx("div", {
								className: "text-sm text-muted-foreground p-3",
								children: "Loading…"
							}),
							!loading && filtered.length === 0 && /* @__PURE__ */ jsx("div", {
								className: "text-sm text-muted-foreground p-3",
								children: "No tables"
							}),
							filtered.map((t) => {
								return /* @__PURE__ */ jsxs("button", {
									onClick: () => {
										setSelected(t);
										setTab("browse");
									},
									className: `w-full text-left px-2.5 py-1.5 rounded-md text-sm flex items-center gap-2 transition-colors ${selected && selected.table_schema === t.table_schema && selected.table_name === t.table_name ? "bg-primary/10 text-primary" : "hover:bg-accent"}`,
									children: [/* @__PURE__ */ jsx(Table, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ jsxs("span", {
										className: "truncate",
										children: [/* @__PURE__ */ jsxs("span", {
											className: "text-muted-foreground",
											children: [t.table_schema, "."]
										}), t.table_name]
									})]
								}, `${t.table_schema}.${t.table_name}`);
							})
						]
					})
				})]
			}), /* @__PURE__ */ jsx("main", {
				className: "flex-1 overflow-hidden flex flex-col",
				children: /* @__PURE__ */ jsxs(Tabs, {
					value: tab,
					onValueChange: setTab,
					className: "flex-1 flex flex-col",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "px-4 pt-3 border-b bg-card",
							children: /* @__PURE__ */ jsxs(TabsList, { children: [
								/* @__PURE__ */ jsxs(TabsTrigger, {
									value: "browse",
									children: [/* @__PURE__ */ jsx(Table, { className: "w-3.5 h-3.5 mr-1.5" }), " Browse"]
								}),
								/* @__PURE__ */ jsxs(TabsTrigger, {
									value: "sql",
									children: [/* @__PURE__ */ jsx(Play, { className: "w-3.5 h-3.5 mr-1.5" }), " SQL"]
								}),
								/* @__PURE__ */ jsxs(TabsTrigger, {
									value: "ai",
									children: [/* @__PURE__ */ jsx(Sparkles, { className: "w-3.5 h-3.5 mr-1.5" }), " Ask AI"]
								})
							] })
						}),
						/* @__PURE__ */ jsx(TabsContent, {
							value: "browse",
							className: "flex-1 overflow-hidden m-0",
							children: /* @__PURE__ */ jsx(BrowsePane, {
								conn,
								table: selected
							})
						}),
						/* @__PURE__ */ jsx(TabsContent, {
							value: "sql",
							className: "flex-1 overflow-hidden m-0",
							children: /* @__PURE__ */ jsx(SqlPane, { conn })
						}),
						/* @__PURE__ */ jsx(TabsContent, {
							value: "ai",
							className: "flex-1 overflow-hidden m-0",
							children: /* @__PURE__ */ jsx(AiPane, { conn })
						})
					]
				})
			})]
		})]
	});
}
function BrowsePane({ conn, table }) {
	const fetchTable = useServerFn(getTableData);
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(false);
	useEffect(() => {
		if (!table) return;
		setLoading(true);
		setData(null);
		withUiTimeout(fetchTable({ data: {
			...conn,
			schema: table.table_schema,
			table: table.table_name,
			limit: 100
		} }), 25).then((r) => setData(r)).catch((e) => toast.error(getErrorMessage(e, "Failed to load rows"))).finally(() => setLoading(false));
	}, [
		table,
		conn,
		fetchTable
	]);
	if (!table) return /* @__PURE__ */ jsx("div", {
		className: "p-8 text-muted-foreground",
		children: "Select a table."
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "h-full flex flex-col",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "px-4 py-2 border-b bg-muted/30 text-sm",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "font-medium",
				children: [
					table.table_schema,
					".",
					table.table_name
				]
			}), data && /* @__PURE__ */ jsxs("span", {
				className: "text-muted-foreground ml-3",
				children: [
					data.rows.length,
					" rows · ",
					data.columns.length,
					" columns"
				]
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "flex-1 overflow-auto",
			children: loading ? /* @__PURE__ */ jsxs("div", {
				className: "p-8 flex items-center gap-2 text-muted-foreground",
				children: [/* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }), " Loading…"]
			}) : data ? /* @__PURE__ */ jsx(ResultsTable, {
				rows: data.rows,
				columns: data.columns.map((c) => c.column_name)
			}) : null
		})]
	});
}
function SqlPane({ conn }) {
	const run = useServerFn(runQuery);
	const [query, setQuery] = useState("SELECT NOW();");
	const [result, setResult] = useState(null);
	const [loading, setLoading] = useState(false);
	const execute = async () => {
		if (!query.trim()) return;
		setLoading(true);
		try {
			const r = await withUiTimeout(run({ data: {
				...conn,
				query
			} }), 30);
			setResult(r);
			if (!r.ok) toast.error(r.error ?? "Query failed");
		} catch (e) {
			toast.error(getErrorMessage(e, "Failed"));
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "h-full flex flex-col",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "p-3 border-b bg-muted/20",
			children: [/* @__PURE__ */ jsx(Textarea, {
				value: query,
				onChange: (e) => setQuery(e.target.value),
				placeholder: "Write your SQL query…",
				className: "font-mono text-sm min-h-32 resize-none bg-card",
				onKeyDown: (e) => {
					if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
						e.preventDefault();
						execute();
					}
				}
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-2 flex items-center justify-between",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs text-muted-foreground",
					children: "Cmd/Ctrl + Enter to run"
				}), /* @__PURE__ */ jsxs(Button, {
					onClick: execute,
					disabled: loading,
					size: "sm",
					children: [loading ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ jsx(Play, { className: "w-4 h-4 mr-2" }), "Run"]
				})]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex-1 overflow-auto",
			children: [result?.ok && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
				className: "px-4 py-2 border-b text-xs text-muted-foreground bg-muted/30",
				children: [
					result.rowCount,
					" rows · ",
					result.durationMs,
					"ms"
				]
			}), /* @__PURE__ */ jsx(ResultsTable, {
				rows: result.rows ?? [],
				columns: result.columns ?? []
			})] }), result && !result.ok && /* @__PURE__ */ jsx("div", {
				className: "p-4 m-4 rounded-md bg-destructive/10 text-destructive text-sm font-mono whitespace-pre-wrap",
				children: result.error
			})]
		})]
	});
}
function AiPane({ conn }) {
	const ask = useServerFn(aiQuery);
	const [question, setQuestion] = useState("");
	const [result, setResult] = useState(null);
	const [loading, setLoading] = useState(false);
	const submit = async () => {
		if (!question.trim()) return;
		setLoading(true);
		setResult(null);
		try {
			const r = await withUiTimeout(ask({ data: {
				...conn,
				question
			} }), 45);
			setResult(r);
			if (!r.ok) toast.error(r.error ?? "AI query failed");
		} catch (e) {
			toast.error(getErrorMessage(e, "Failed"));
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "h-full flex flex-col",
		children: [/* @__PURE__ */ jsx("div", {
			className: "p-3 border-b bg-muted/20",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ jsx(Input, {
					value: question,
					onChange: (e) => setQuestion(e.target.value),
					placeholder: "Ask a question in plain English (e.g. 'top 10 customers by revenue')",
					onKeyDown: (e) => e.key === "Enter" && !loading && submit()
				}), /* @__PURE__ */ jsxs(Button, {
					onClick: submit,
					disabled: loading,
					children: [loading ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ jsx(Sparkles, { className: "w-4 h-4 mr-2" }), "Ask"]
				})]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex-1 overflow-auto",
			children: [
				result?.query && /* @__PURE__ */ jsxs("div", {
					className: "p-3 border-b bg-card",
					children: [/* @__PURE__ */ jsx("div", {
						className: "text-xs uppercase tracking-wide text-muted-foreground mb-1",
						children: "Generated SQL"
					}), /* @__PURE__ */ jsx("pre", {
						className: "text-sm font-mono whitespace-pre-wrap text-foreground",
						children: result.query
					})]
				}),
				result?.ok && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
					className: "px-4 py-2 border-b text-xs text-muted-foreground bg-muted/30",
					children: [result.rowCount, " rows"]
				}), /* @__PURE__ */ jsx(ResultsTable, {
					rows: result.rows ?? [],
					columns: result.columns ?? []
				})] }),
				result && !result.ok && /* @__PURE__ */ jsx("div", {
					className: "p-4 m-4 rounded-md bg-destructive/10 text-destructive text-sm font-mono whitespace-pre-wrap",
					children: result.error
				})
			]
		})]
	});
}
function ResultsTable({ rows, columns }) {
	if (rows.length === 0) return /* @__PURE__ */ jsx("div", {
		className: "p-8 text-sm text-muted-foreground",
		children: "No rows returned."
	});
	return /* @__PURE__ */ jsxs("table", {
		className: "w-full text-sm",
		children: [/* @__PURE__ */ jsx("thead", {
			className: "sticky top-0 bg-card border-b",
			children: /* @__PURE__ */ jsx("tr", { children: columns.map((c) => /* @__PURE__ */ jsx("th", {
				className: "text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap",
				children: c
			}, c)) })
		}), /* @__PURE__ */ jsx("tbody", { children: rows.map((row, i) => /* @__PURE__ */ jsx("tr", {
			className: "border-b hover:bg-accent/40",
			children: columns.map((c) => {
				const v = row[c];
				const s = v === null || v === void 0 ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
				return /* @__PURE__ */ jsx("td", {
					className: "px-3 py-1.5 whitespace-nowrap max-w-md truncate font-mono text-xs",
					children: v === null ? /* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground italic",
						children: "null"
					}) : s
				}, c);
			})
		}, i)) })]
	});
}
//#endregion
export { App as component };

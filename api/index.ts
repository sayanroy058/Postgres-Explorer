/// <reference path="./server.d.ts" />
import handler from "../dist/server/server.js";
import type { IncomingMessage, ServerResponse } from "node:http";

export const config = { runtime: "nodejs" };

type FetchHandler = { fetch(request: Request): Response | Promise<Response> };
type NodeRequest = IncomingMessage & {
  url?: string;
  headers: IncomingMessage["headers"];
  method?: string;
};

type RequestLike = Request | NodeRequest;

function isFetchRequest(request: RequestLike): request is Request {
  return typeof (request as Request).headers?.get === "function";
}

function getHeader(headers: NodeRequest["headers"], name: string): string | undefined {
  const value = headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value ?? undefined;
}

async function readBody(request: NodeRequest): Promise<BodyInit | undefined> {
  if (request.method === "GET" || request.method === "HEAD") {
    return undefined;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }

  return chunks.length > 0 ? Buffer.concat(chunks) : undefined;
}

async function toFetchRequest(request: NodeRequest): Promise<Request> {
  const proto = getHeader(request.headers, "x-forwarded-proto") ?? "https";
  const host = getHeader(request.headers, "x-forwarded-host") ?? getHeader(request.headers, "host") ?? "localhost";
  const url = new URL(request.url ?? "/", `${proto}://${host}`);
  const body = await readBody(request);

  return new Request(url, {
    method: request.method ?? "GET",
    headers: new Headers(
      Object.entries(request.headers).flatMap(([key, value]) => {
        if (value === undefined) return [];
        return Array.isArray(value) ? value.map((entry) => [key, entry]) : [[key, value]];
      }),
    ),
    body,
  });
}

async function sendNodeResponse(response: Response, nodeResponse: ServerResponse): Promise<void> {
  nodeResponse.statusCode = response.status;
  nodeResponse.statusMessage = response.statusText;

  const headersWithOptionalGetSetCookie = response.headers as Headers & {
    getSetCookie?: () => string[];
  };

  response.headers.forEach((value, key) => {
    if (key !== "set-cookie") {
      nodeResponse.setHeader(key, value);
    }
  });

  const setCookieValues = headersWithOptionalGetSetCookie.getSetCookie?.();
  if (setCookieValues && setCookieValues.length > 0) {
    nodeResponse.setHeader("set-cookie", setCookieValues);
  } else {
    const setCookieHeader = response.headers.get("set-cookie");
    if (setCookieHeader) {
      nodeResponse.setHeader("set-cookie", setCookieHeader);
    }
  }

  if (!response.body) {
    nodeResponse.end();
    return;
  }

  const body = Buffer.from(await response.arrayBuffer());
  nodeResponse.end(body);
}

export default async function defaultHandler(request: Request): Promise<Response>;
export default async function defaultHandler(request: NodeRequest, response: ServerResponse): Promise<void>;
export default async function defaultHandler(request: RequestLike, response?: ServerResponse) {
  const fetchRequest = isFetchRequest(request) ? request : await toFetchRequest(request);
  const fetchResponse = await (handler as FetchHandler).fetch(fetchRequest);

  if (response) {
    await sendNodeResponse(fetchResponse, response);
    return;
  }

  return fetchResponse;
}

/// <reference path="./server.d.ts" />
import handler from "../dist/server/server.js";

export const config = { runtime: "nodejs" };

export default function (request: Request) {
  if (!request.url.startsWith("http")) {
    const host = request.headers.get("host") ?? "localhost";
    const proto = request.headers.get("x-forwarded-proto") ?? "https";
    const absoluteUrl = new URL(request.url, `${proto}://${host}`);
    request = new Request(absoluteUrl, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      // @ts-expect-error Node fetch requires duplex for streamed bodies
      duplex: request.body ? "half" : undefined,
    });
  }
  return handler.fetch(request);
}

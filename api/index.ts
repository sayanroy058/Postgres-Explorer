import handler from "../dist/server/server.js";

export const config = { runtime: "nodejs" };

export default function (request: Request) {
  return handler.fetch(request);
}

declare module "../dist/server/server.js" {
  const handler: { fetch(request: Request): Response | Promise<Response> };
  export default handler;
}

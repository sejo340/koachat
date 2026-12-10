import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter, createTRPCContext } from "@koachat/api";

const corsHeaders = {
  "Access-Control-Allow-Origin": "http://localhost:3001",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

// Preflight check from the browser
export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

const handler = async (req: Request) => {
  const res = await fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => createTRPCContext({ headers: req.headers }),
  });

  // Attach CORS headers to EVERY response (success AND error)
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(corsHeaders)) headers.set(k, v);

  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
};

export { handler as GET, handler as POST };
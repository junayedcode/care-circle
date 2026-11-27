import { auth, reconnectMongo } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

// A cold Vercel function may need to open its first Atlas connection (up to the
// 10s server selection timeout) before Better Auth can run. Give the auth route
// enough time so that connection is not cut off by the platform default.
export const maxDuration = 30;

// On Vercel a warm function instance can keep a MongoClient whose topology was
// closed by an earlier failed connection attempt. Every later auth request on
// that instance then fails immediately with MongoTopologyClosedError. connect()
// is idempotent and recreates a closed topology, so make sure the pool is
// connected before handing the request to Better Auth.
async function handle(request, handler) {
  await reconnectMongo();
  return handler(request);
}

export function GET(request) {
  return handle(request, handlers.GET);
}

export function POST(request) {
  return handle(request, handlers.POST);
}

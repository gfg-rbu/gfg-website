import { eventDetails } from "@/routes/event/data";

const DEFAULT_LIMIT = 2;
const MAX_LIMIT = 20;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedLimit = Number(searchParams.get("limit") ?? DEFAULT_LIMIT);
  const requestedOffset = Number(searchParams.get("offset") ?? 0);
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(Math.floor(requestedLimit), MAX_LIMIT)) : DEFAULT_LIMIT;
  const offset = Number.isFinite(requestedOffset) ? Math.max(0, Math.floor(requestedOffset)) : 0;
  const items = eventDetails.slice(offset, offset + limit);
  const nextOffset = offset + items.length;
  return Response.json({ items, total: eventDetails.length, hasMore: nextOffset < eventDetails.length, nextOffset });
}

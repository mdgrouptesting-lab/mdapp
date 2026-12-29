import { getSiteContent } from "@/lib/content/server";

export const dynamic = "force-dynamic";

/** Public website content (contact details, services, team…) for the React Native app. */
export async function GET() {
  return Response.json(await getSiteContent(), { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}

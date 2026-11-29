import { publishDailyNews } from "@/lib/auto-news";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await publishDailyNews();
    return Response.json({ ok: true, ...result });
  } catch (error) {
    console.error("Daily news import failed:", error);
    return Response.json({ error: "Daily news import failed." }, { status: 500 });
  }
}

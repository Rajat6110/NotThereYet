import { NextResponse } from "next/server";
import { openUploadSlot } from "@/lib/actions/trips";

export const dynamic = "force-dynamic";

/** Opens a short-lived signed upload slot on the Supabase `media` bucket. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { tripId?: string | null; mimeType?: string };
    if (!body.mimeType) {
      return NextResponse.json({ error: "Missing the file type." }, { status: 400 });
    }
    const slot = await openUploadSlot({
      tripId: body.tripId ?? null,
      mimeType: body.mimeType,
    });
    return NextResponse.json(slot);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not open an upload slot.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
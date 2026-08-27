import { NextResponse } from "next/server";
import { commitMedia, type CommitMediaInput } from "@/lib/actions/trips";

export const dynamic = "force-dynamic";

/** Records the uploaded file's metadata once its bytes are in the bucket. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CommitMediaInput;
    if (!body?.path || !body?.mimeType) {
      return NextResponse.json({ error: "Missing upload details." }, { status: 400 });
    }
    const media = await commitMedia({
      path: body.path,
      mimeType: body.mimeType,
      mediaType: body.mediaType === "video" ? "video" : "photo",
      fileSize: Number(body.fileSize ?? 0),
      width: body.width ?? null,
      height: body.height ?? null,
      durationSec: body.durationSec ?? null,
      takenAt: body.takenAt ?? null,
      caption: body.caption ?? null,
      altText: body.altText ?? null,
      tripId: body.tripId ?? null,
    });
    return NextResponse.json(media);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not save that upload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
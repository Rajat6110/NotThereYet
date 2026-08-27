import { prisma } from "@/lib/prisma";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { InboxList, type InboxItem } from "@/features/admin/InboxList";

export default async function InboxPage() {
  const [media, trips] = await Promise.all([
    prisma.media.findMany({
      where: { trip_id: null },
      orderBy: { created_at: "desc" },
      select: { id: true, public_url: true, media_type: true, caption: true, created_at: true },
    }),
    prisma.trip.findMany({ orderBy: { start_date: "desc" }, select: { id: true, title: true } }),
  ]);

  const items: InboxItem[] = media.map((m) => ({
    id: m.id,
    public_url: m.public_url,
    media_type: m.media_type,
    caption: m.caption,
    created_at: m.created_at.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-moss">THE INBOX</p>
      <h1 className="display mt-3 text-chapter text-forest">Capture first. Organise later.</h1>
      <p className="mt-4 max-w-measure text-ink/70">
        Drop things in while you're still travelling — no trip needed yet. Assign them
        whenever you get to it; nothing expires.
      </p>

      <div className="mt-10">
        <MediaUploader compact />
      </div>

      <section className="mt-14">
        <h2 className="eyebrow text-moss">
          WAITING — {items.length} ITEM{items.length === 1 ? "" : "S"}
        </h2>
        {items.length === 0 ? (
          <p className="mt-6 text-meta uppercase text-ink/50">The inbox is empty. Good.</p>
        ) : (
          <div className="mt-6">
            <InboxList items={items} trips={trips} />
          </div>
        )}
      </section>
    </div>
  );
}
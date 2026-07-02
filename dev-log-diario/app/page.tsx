import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ComposeBox } from "@/components/compose-box";
import { EntryCard } from "@/components/entry-card";
import { getEntries, getTodayEntry, toDateString, todayDate } from "@/lib/entries";

export const dynamic = "force-dynamic";

/** "Hoy — miércoles 2 de julio" / "Ayer — …" / fecha formateada. */
function dayLabel(date: string): string {
  const formatted = new Date(`${date}T12:00:00`).toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (date === todayDate()) return `Hoy — ${formatted}`;

  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (date === toDateString(y)) return `Ayer — ${formatted}`;

  return formatted;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const [entries, today] = await Promise.all([
    getEntries(tag ? { tag } : undefined),
    getTodayEntry(),
  ]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-8">
      <header className="flex items-center justify-between">
        <h1 className="font-semibold">▍devlog</h1>
        {tag ? (
          <Link href="/">
            <Badge>#{tag} ✕</Badge>
          </Link>
        ) : null}
      </header>

      <ComposeBox
        initialContent={today?.content ?? ""}
        initialTags={(today?.tags ?? []).join(", ")}
      />

      {entries.map((entry) => (
        <section key={entry.date} className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {dayLabel(entry.date)}
          </h2>
          <EntryCard entry={entry} />
        </section>
      ))}

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {tag ? `No hay entradas con #${tag}.` : "No hay entradas todavía."}
        </p>
      ) : null}
    </main>
  );
}

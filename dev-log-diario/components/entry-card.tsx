import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Entry } from "@/lib/entries";

/** Tarjeta de una entrada: tags clicables (filtran el feed) + contenido. */
export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 pt-6">
        {entry.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {entry.tags.map((tag) => (
              <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
                <Badge variant="secondary">#{tag}</Badge>
              </Link>
            ))}
          </div>
        ) : null}
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {entry.content}
        </p>
      </CardContent>
    </Card>
  );
}

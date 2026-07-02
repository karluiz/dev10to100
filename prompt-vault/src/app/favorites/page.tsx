import { listPrompts } from "@/lib/actions/prompt-actions";
import { listCollections } from "@/lib/actions/collection-actions";
import { LibraryPageClient } from "../library-page-client";

export default async function FavoritesPage() {
  const [prompts, collections] = await Promise.all([
    listPrompts({ isFavorite: true }),
    listCollections(),
  ]);

  return <LibraryPageClient prompts={prompts} collections={collections} />;
}

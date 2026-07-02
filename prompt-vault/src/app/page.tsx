import { listPrompts, seedSamplePrompts } from "@/lib/actions/prompt-actions";
import { listCollections } from "@/lib/actions/collection-actions";
import { LibraryPageClient } from "./library-page-client";

export default async function HomePage() {
  await seedSamplePrompts();

  const [prompts, collections] = await Promise.all([
    listPrompts(),
    listCollections(),
  ]);

  return <LibraryPageClient prompts={prompts} collections={collections} />;
}

"use client";

import { useState, useMemo } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { PromptGrid } from "@/components/library/prompt-grid";
import { SearchBar } from "@/components/library/search-bar";
import { Button } from "@/components/ui/button";
import type { Prompt, PromptCategory, PromptCollection } from "@/types/prompt";
import Link from "next/link";

interface LibraryPageClientProps {
  prompts: Prompt[];
  collections: PromptCollection[];
}

export function LibraryPageClient({ prompts, collections }: LibraryPageClientProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<PromptCategory | undefined>();

  const filtered = useMemo(() => {
    return prompts.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [prompts, search, activeCategory]);

  return (
    <>
      <Sidebar
        collections={collections}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />
      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-6">
          {/* Header row */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">
                {activeCategory
                  ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Prompts`
                  : "All Prompts"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {filtered.length} prompt{filtered.length !== 1 ? "s" : ""}
              </p>
            </div>
            <Link href="/prompts/new">
              <Button>+ New Prompt</Button>
            </Link>
          </div>

          {/* Search */}
          <SearchBar value={search} onChange={setSearch} />

          {/* Grid */}
          <PromptGrid prompts={filtered} />
        </div>
      </div>
    </>
  );
}

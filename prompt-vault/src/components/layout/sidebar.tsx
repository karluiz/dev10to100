"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  PROMPT_CATEGORIES,
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  type PromptCategory,
} from "@/types/prompt";
import type { PromptCollection } from "@/types/prompt";

interface SidebarProps {
  collections: PromptCollection[];
  activeCategory?: PromptCategory;
  onCategoryChange: (category?: PromptCategory) => void;
}

const NAV_ITEMS = [
  { href: "/", icon: "📋", label: "All Prompts" },
  { href: "/favorites", icon: "⭐", label: "Favorites" },
];

export function Sidebar({ collections, activeCategory, onCategoryChange }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-56 border-r bg-muted/20 shrink-0 hidden md:block">
      <ScrollArea className="h-[calc(100vh-3.5rem)]">
        <div className="p-4 space-y-6">
          {/* Navigation */}
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "w-full justify-start gap-2 text-sm",
                    pathname === item.href && "bg-accent"
                  )}
                  onClick={() => {
                    if (item.href === "/") onCategoryChange(undefined);
                  }}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>

          <Separator />

          {/* Categories */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
              Categories
            </p>
            {PROMPT_CATEGORIES.map((cat) => (
              <Button
                key={cat}
                variant="ghost"
                size="sm"
                className={cn(
                  "w-full justify-start gap-2 text-sm",
                  activeCategory === cat && "bg-accent"
                )}
                onClick={() => onCategoryChange(activeCategory === cat ? undefined : cat)}
              >
                <span>{CATEGORY_ICONS[cat]}</span>
                {CATEGORY_LABELS[cat]}
              </Button>
            ))}
          </div>

          <Separator />

          {/* Collections */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
              Collections
            </p>
            {collections.map((col) => (
              <Link key={col._id} href={`/collections/${col._id}`}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "w-full justify-start gap-2 text-sm",
                    pathname === `/collections/${col._id}` && "bg-accent"
                  )}
                >
                  <span>{col.icon}</span>
                  {col.name}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {col.promptIds.length}
                  </span>
                </Button>
              </Link>
            ))}
            {collections.length === 0 && (
              <p className="text-xs text-muted-foreground px-2">No collections yet</p>
            )}
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}

"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Prompt } from "@/types/prompt";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/types/prompt";
import Link from "next/link";
import { toggleFavorite, incrementUsage } from "@/lib/actions/prompt-actions";
import { toast } from "sonner";
import { useTransition } from "react";

interface PromptCardProps {
  prompt: Prompt;
}

export function PromptCard({ prompt }: PromptCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await navigator.clipboard.writeText(prompt.content);
    startTransition(async () => {
      await incrementUsage(prompt.slug);
    });
    toast.success("Copied to clipboard!");
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startTransition(async () => {
      await toggleFavorite(prompt.slug);
    });
  };

  return (
    <Link href={`/prompts/${prompt.slug}`}>
      <Card className="h-full hover:ring-2 hover:ring-primary/20 transition-all group cursor-pointer">
        <CardHeader className="p-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${CATEGORY_COLORS[prompt.category]}`}
              />
              <span className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                {prompt.title}
              </span>
            </div>
            <button
              onClick={handleFavorite}
              disabled={isPending}
              className="shrink-0 text-lg hover:scale-110 transition-transform"
            >
              {prompt.isFavorite ? "⭐" : "☆"}
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
            <span>{CATEGORY_ICONS[prompt.category]}</span>
            <span className="capitalize">{prompt.category}</span>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-3">
          {/* Preview */}
          {prompt.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {prompt.description}
            </p>
          )}

          {/* Variables */}
          {prompt.variables.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {prompt.variables.map((v) => (
                <Badge key={v.name} variant="outline" className="text-[10px] px-1.5 py-0 font-mono">
                  {`{{${v.name}}}`}
                </Badge>
              ))}
            </div>
          )}

          {/* Stats row */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span>⭐ {prompt.rating > 0 ? prompt.rating.toFixed(1) : "—"}</span>
              <span>📋 {prompt.usageCount}</span>
            </div>
            <span className="text-[10px]">v{prompt.version} · @{prompt.author}</span>
          </div>

          {/* Tags */}
          {prompt.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {prompt.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">
                  {tag}
                </Badge>
              ))}
              {prompt.tags.length > 3 && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  +{prompt.tags.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* Quick copy */}
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs"
            onClick={handleCopy}
          >
            📋 Copy Prompt
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
}

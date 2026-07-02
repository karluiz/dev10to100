"use client";

import { Button } from "@/components/ui/button";
import { toggleFavorite } from "@/lib/actions/prompt-actions";
import { useTransition } from "react";

interface FavoriteButtonProps {
  slug: string;
  isFavorite: boolean;
}

export function FavoriteButton({ slug, isFavorite }: FavoriteButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      await toggleFavorite(slug);
    });
  };

  return (
    <Button variant="outline" size="sm" onClick={handleToggle} disabled={isPending}>
      {isFavorite ? "⭐ Favorited" : "☆ Favorite"}
    </Button>
  );
}

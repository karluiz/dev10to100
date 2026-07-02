"use client";

import { Button } from "@/components/ui/button";
import { incrementUsage } from "@/lib/actions/prompt-actions";
import { toast } from "sonner";
import { useTransition } from "react";

interface CopyButtonProps {
  content: string;
  slug: string;
}

export function CopyButton({ content, slug }: CopyButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    startTransition(async () => {
      await incrementUsage(slug);
    });
    toast.success("Copied to clipboard!");
  };

  return (
    <Button variant="outline" size="sm" onClick={handleCopy} disabled={isPending}>
      📋 Copy
    </Button>
  );
}

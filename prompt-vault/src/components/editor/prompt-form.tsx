"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PROMPT_CATEGORIES,
  CATEGORY_LABELS,
} from "@/types/prompt";
import type { Prompt } from "@/types/prompt";

interface PromptFormProps {
  action: (
    prevState: { success: boolean; error?: string },
    formData: FormData
  ) => Promise<{ success: boolean; error?: string; slug?: string }>;
  defaultValues?: Partial<Prompt>;
  submitLabel?: string;
}

export function PromptForm({
  action,
  defaultValues,
  submitLabel = "Create Prompt",
}: PromptFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    success: false,
    error: undefined,
  });

  return (
    <form action={formAction} className="space-y-6 max-w-3xl">
      {state.error && (
        <div className="p-3 text-sm bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
          {state.error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          name="title"
          required
          defaultValue={defaultValues?.title}
          placeholder="e.g., Code Review Expert"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          name="description"
          defaultValue={defaultValues?.description}
          placeholder="Short description of what this prompt does"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">
          Prompt Content * <span className="text-xs text-muted-foreground">(use {"{{variable}}"} for templates)</span>
        </Label>
        <Textarea
          id="content"
          name="content"
          required
          rows={12}
          defaultValue={defaultValues?.content}
          placeholder={`You are an expert {{language}} developer.\n\nHelp me with {{task}}.\n\nContext: {{context}}`}
          className="font-mono text-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select name="category" defaultValue={defaultValues?.category || "coding"}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {PROMPT_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="author">Author *</Label>
          <Input
            id="author"
            name="author"
            required
            defaultValue={defaultValues?.author}
            placeholder="Your name"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <Input
            id="model"
            name="model"
            defaultValue={defaultValues?.model || "any"}
            placeholder="e.g., gpt-4, claude-3.5"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="provider">Provider</Label>
          <Input
            id="provider"
            name="provider"
            defaultValue={defaultValues?.provider || "any"}
            placeholder="e.g., openai, anthropic"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="temperature">Temperature</Label>
          <Input
            id="temperature"
            name="temperature"
            type="number"
            step="0.1"
            min="0"
            max="2"
            defaultValue={defaultValues?.temperature}
            placeholder="0.7"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          name="tags"
          defaultValue={defaultValues?.tags?.join(", ")}
          placeholder="coding, review, typescript"
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}

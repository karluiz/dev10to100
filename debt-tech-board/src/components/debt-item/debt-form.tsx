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
  DEBT_CATEGORIES,
  SEVERITIES,
  EFFORTS,
  CATEGORY_LABELS,
  SEVERITY_LABELS,
  EFFORT_LABELS,
} from "@/types/debt";
import type { DebtItem } from "@/types/debt";

interface DebtFormProps {
  action: (prevState: { success: boolean; error?: string }, formData: FormData) => Promise<{ success: boolean; error?: string; id?: string }>;
  defaultValues?: Partial<DebtItem>;
  submitLabel?: string;
}

export function DebtForm({ action, defaultValues, submitLabel = "Create Item" }: DebtFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    success: false,
    error: undefined,
  });

  return (
    <form action={formAction} className="space-y-6 max-w-2xl">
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
          placeholder="e.g., Migrate v2 API to v3 endpoints"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={defaultValues?.description}
          placeholder="Describe the technical debt, its impact, and potential solutions..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select name="category" defaultValue={defaultValues?.category || "code"}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {DEBT_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="severity">Severity *</Label>
          <Select name="severity" defaultValue={defaultValues?.severity || "medium"}>
            <SelectTrigger>
              <SelectValue placeholder="Select severity" />
            </SelectTrigger>
            <SelectContent>
              {SEVERITIES.map((s) => (
                <SelectItem key={s} value={s}>
                  {SEVERITY_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="effort">Effort *</Label>
          <Select name="effort" defaultValue={defaultValues?.effort || "m"}>
            <SelectTrigger>
              <SelectValue placeholder="Effort" />
            </SelectTrigger>
            <SelectContent>
              {EFFORTS.map((e) => (
                <SelectItem key={e} value={e}>
                  {EFFORT_LABELS[e]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="impact">Impact (1-10) *</Label>
          <Input
            id="impact"
            name="impact"
            type="number"
            min={1}
            max={10}
            required
            defaultValue={defaultValues?.impact || 5}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="area">Area *</Label>
          <Input
            id="area"
            name="area"
            required
            defaultValue={defaultValues?.area}
            placeholder="e.g., payments-service"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="reporter">Reporter *</Label>
          <Input
            id="reporter"
            name="reporter"
            required
            defaultValue={defaultValues?.reporter}
            placeholder="Your name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="assignee">Assignee</Label>
          <Input
            id="assignee"
            name="assignee"
            defaultValue={defaultValues?.assignee}
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          name="tags"
          defaultValue={defaultValues?.tags?.join(", ")}
          placeholder="legacy, security, performance"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="dueDate">Due Date</Label>
        <Input
          id="dueDate"
          name="dueDate"
          type="date"
          defaultValue={
            defaultValues?.dueDate
              ? new Date(defaultValues.dueDate).toISOString().split("T")[0]
              : undefined
          }
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}

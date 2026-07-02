"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface NoteFormProps {
  action: (formData: FormData) => Promise<void>;
}

export function NoteForm({ action }: NoteFormProps) {
  return (
    <form action={action} className="space-y-3">
      <Input name="author" placeholder="Your name" required className="max-w-xs" />
      <Textarea name="content" placeholder="Add a note..." required rows={3} />
      <Button type="submit" size="sm" variant="outline">
        Add Note
      </Button>
    </form>
  );
}

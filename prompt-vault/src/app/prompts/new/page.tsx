import { redirect } from "next/navigation";
import { createPrompt } from "@/lib/actions/prompt-actions";
import { PromptForm } from "@/components/editor/prompt-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NewPromptPage() {
  async function handleCreate(
    _prevState: { success: boolean; error?: string },
    formData: FormData
  ) {
    "use server";
    const result = await createPrompt(formData);
    if (result.success && result.slug) {
      redirect(`/prompts/${result.slug}`);
    }
    return result;
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm">← Back</Button>
          </Link>
          <h1 className="text-2xl font-bold">New Prompt</h1>
        </div>
        <PromptForm action={handleCreate} submitLabel="Create Prompt" />
      </div>
    </div>
  );
}

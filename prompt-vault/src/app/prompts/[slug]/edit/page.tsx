import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getPromptBySlug, updatePrompt } from "@/lib/actions/prompt-actions";
import { PromptForm } from "@/components/editor/prompt-form";
import { Button } from "@/components/ui/button";

interface EditPromptPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditPromptPage({ params }: EditPromptPageProps) {
  const { slug } = await params;
  const prompt = await getPromptBySlug(slug);
  if (!prompt) notFound();

  async function handleUpdate(
    _prevState: { success: boolean; error?: string },
    formData: FormData
  ) {
    "use server";
    const result = await updatePrompt(slug, formData);
    if (result.success) {
      redirect(`/prompts/${slug}`);
    }
    return result;
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/prompts/${slug}`}>
            <Button variant="ghost" size="sm">← Back</Button>
          </Link>
          <h1 className="text-2xl font-bold">Edit: {prompt.title}</h1>
        </div>
        <PromptForm action={handleUpdate} defaultValues={prompt} submitLabel="Save Changes" />
      </div>
    </div>
  );
}

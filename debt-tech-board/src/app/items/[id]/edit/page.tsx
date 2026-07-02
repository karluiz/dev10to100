import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getDebtItem, updateDebtItem } from "@/lib/actions/debt-actions";
import { DebtForm } from "@/components/debt-item/debt-form";
import { Button } from "@/components/ui/button";

interface EditItemPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditItemPage({ params }: EditItemPageProps) {
  const { id } = await params;
  const item = await getDebtItem(id);
  if (!item) notFound();

  async function handleUpdate(_prevState: { success: boolean; error?: string }, formData: FormData) {
    "use server";
    const result = await updateDebtItem(id, formData);
    if (result.success) {
      redirect(`/items/${id}`);
    }
    return result;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/items/${id}`}>
          <Button variant="ghost" size="sm">← Back</Button>
        </Link>
        <h1 className="text-2xl font-bold">Edit: {item.title}</h1>
      </div>
      <DebtForm action={handleUpdate} defaultValues={item} submitLabel="Save Changes" />
    </div>
  );
}

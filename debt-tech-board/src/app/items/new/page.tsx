import { redirect } from "next/navigation";
import { createDebtItem } from "@/lib/actions/debt-actions";
import { DebtForm } from "@/components/debt-item/debt-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NewItemPage() {
  async function handleCreate(_prevState: { success: boolean; error?: string }, formData: FormData) {
    "use server";
    const result = await createDebtItem(formData);
    if (result.success) {
      redirect("/");
    }
    return result;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="ghost" size="sm">← Back</Button>
        </Link>
        <h1 className="text-2xl font-bold">New Debt Item</h1>
      </div>
      <DebtForm action={handleCreate} submitLabel="Create Item" />
    </div>
  );
}

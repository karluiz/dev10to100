import { notFound } from "next/navigation";
import Link from "next/link";
import { getDebtItem, deleteDebtItem, addNote } from "@/lib/actions/debt-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  SEVERITY_LABELS,
  SEVERITY_COLORS,
  STATUS_LABELS,
  EFFORT_LABELS,
} from "@/types/debt";
import { redirect } from "next/navigation";
import { NoteForm } from "./note-form";

interface ItemDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ItemDetailPage({ params }: ItemDetailPageProps) {
  const { id } = await params;
  const item = await getDebtItem(id);
  if (!item) notFound();

  async function handleDelete() {
    "use server";
    await deleteDebtItem(id);
    redirect("/");
  }

  async function handleAddNote(formData: FormData) {
    "use server";
    const content = formData.get("content") as string;
    const author = formData.get("author") as string;
    if (content && author) {
      await addNote(id, content, author);
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="ghost" size="sm">← Back</Button>
        </Link>
        <div className="flex-1" />
        <Link href={`/items/${id}/edit`}>
          <Button variant="outline" size="sm">✏️ Edit</Button>
        </Link>
        <form action={handleDelete}>
          <Button variant="destructive" size="sm" type="submit">🗑️ Delete</Button>
        </form>
      </div>

      {/* Title & Status */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className={`w-3 h-3 rounded-full ${SEVERITY_COLORS[item.severity]}`} />
          <h1 className="text-2xl font-bold">{item.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>{STATUS_LABELS[item.status]}</Badge>
          <Badge variant="outline">{SEVERITY_LABELS[item.severity]}</Badge>
          <Badge variant="outline">{CATEGORY_ICONS[item.category]} {CATEGORY_LABELS[item.category]}</Badge>
        </div>
      </div>

      <Separator />

      {/* Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground block">Impact</span>
          <span className="font-semibold text-lg">{item.impact}/10</span>
        </div>
        <div>
          <span className="text-muted-foreground block">Effort</span>
          <span className="font-semibold text-lg">{EFFORT_LABELS[item.effort]}</span>
        </div>
        <div>
          <span className="text-muted-foreground block">Area</span>
          <span className="font-semibold">{item.area}</span>
        </div>
        <div>
          <span className="text-muted-foreground block">Assignee</span>
          <span className="font-semibold">{item.assignee ? `@${item.assignee}` : "Unassigned"}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground block">Reporter</span>
          <span className="font-semibold">@{item.reporter}</span>
        </div>
        <div>
          <span className="text-muted-foreground block">Created</span>
          <span className="font-semibold">{new Date(item.createdAt).toLocaleDateString()}</span>
        </div>
        {item.dueDate && (
          <div>
            <span className="text-muted-foreground block">Due Date</span>
            <span className="font-semibold">{new Date(item.dueDate).toLocaleDateString()}</span>
          </div>
        )}
        {item.resolvedAt && (
          <div>
            <span className="text-muted-foreground block">Resolved</span>
            <span className="font-semibold">{new Date(item.resolvedAt).toLocaleDateString()}</span>
          </div>
        )}
      </div>

      <Separator />

      {/* Description */}
      {item.description && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{item.description}</p>
          </CardContent>
        </Card>
      )}

      {/* Tags */}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground mr-1">Tags:</span>
          {item.tags.map((tag) => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
        </div>
      )}

      <Separator />

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes ({item.notes.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {item.notes.map((note) => (
            <div key={note._id} className="border-l-2 border-muted pl-3 space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">@{note.author}</span>
                <span>·</span>
                <span>{new Date(note.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-sm">{note.content}</p>
            </div>
          ))}

          {item.notes.length === 0 && (
            <p className="text-sm text-muted-foreground">No notes yet.</p>
          )}

          <Separator />

          <NoteForm action={handleAddNote} />
        </CardContent>
      </Card>
    </div>
  );
}

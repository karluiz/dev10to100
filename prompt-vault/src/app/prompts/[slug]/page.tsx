import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  getPromptBySlug,
  deletePrompt,
} from "@/lib/actions/prompt-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
} from "@/types/prompt";
import { CopyButton } from "./copy-button";
import { FavoriteButton } from "./favorite-button";

interface PromptDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PromptDetailPage({ params }: PromptDetailPageProps) {
  const { slug } = await params;
  const prompt = await getPromptBySlug(slug);
  if (!prompt) notFound();

  async function handleDelete() {
    "use server";
    await deletePrompt(slug);
    redirect("/");
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm">← Back</Button>
          </Link>
          <div className="flex-1" />
          <FavoriteButton slug={prompt.slug} isFavorite={prompt.isFavorite} />
          <Link href={`/prompts/${slug}/edit`}>
            <Button variant="outline" size="sm">✏️ Edit</Button>
          </Link>
          <form action={handleDelete}>
            <Button variant="destructive" size="sm" type="submit">🗑️ Delete</Button>
          </form>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className={`w-3 h-3 rounded-full ${CATEGORY_COLORS[prompt.category]}`} />
            <h1 className="text-2xl font-bold">{prompt.title}</h1>
            <Badge variant="outline">v{prompt.version}</Badge>
          </div>
          <div className="flex gap-2">
            <Badge>{CATEGORY_ICONS[prompt.category]} {CATEGORY_LABELS[prompt.category]}</Badge>
            <Badge variant="outline">@{prompt.author}</Badge>
            <Badge variant="outline">{prompt.model}</Badge>
          </div>
          {prompt.description && (
            <p className="text-sm text-muted-foreground">{prompt.description}</p>
          )}
        </div>

        <Separator />

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground block">Rating</span>
            <span className="font-semibold text-lg">
              ⭐ {prompt.rating > 0 ? prompt.rating.toFixed(1) : "—"} ({prompt.ratingCount})
            </span>
          </div>
          <div>
            <span className="text-muted-foreground block">Usage</span>
            <span className="font-semibold text-lg">📋 {prompt.usageCount}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">Provider</span>
            <span className="font-semibold">{prompt.provider}</span>
          </div>
          {prompt.temperature !== undefined && (
            <div>
              <span className="text-muted-foreground block">Temperature</span>
              <span className="font-semibold">{prompt.temperature}</span>
            </div>
          )}
        </div>

        <Separator />

        {/* Prompt Content */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Prompt Content</CardTitle>
            <CopyButton content={prompt.content} slug={prompt.slug} />
          </CardHeader>
          <CardContent>
            <pre className="text-sm whitespace-pre-wrap font-mono bg-muted p-4 rounded-lg">
              {prompt.content}
            </pre>
          </CardContent>
        </Card>

        {/* Variables */}
        {prompt.variables.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Variables ({prompt.variables.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {prompt.variables.map((v) => (
                  <div key={v.name} className="flex items-center gap-3 text-sm">
                    <Badge variant="outline" className="font-mono">{`{{${v.name}}}`}</Badge>
                    <span className="text-muted-foreground">{v.description || "No description"}</span>
                    {v.defaultValue && (
                      <span className="text-xs bg-muted px-2 py-0.5 rounded">default: {v.defaultValue}</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tags */}
        {prompt.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground mr-1">Tags:</span>
            {prompt.tags.map((tag) => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
          </div>
        )}

        <Separator />

        {/* Version History */}
        {prompt.versions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Version History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[...prompt.versions].reverse().map((v) => (
                <div key={v.version} className="flex items-center gap-3 text-sm">
                  <Badge variant={v.version === prompt.version ? "default" : "outline"}>
                    v{v.version}
                  </Badge>
                  <span className="text-muted-foreground">{v.changelog}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(v.createdAt).toLocaleDateString()} · @{v.author}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

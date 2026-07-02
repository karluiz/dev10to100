"use client";

import { useActionState } from "react";
import { saveEntry, type SaveState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const initialState: SaveState = { ok: true };

/**
 * Formulario de la entrada de hoy. Si hoy ya tiene entrada, viene
 * precargada y guardar la edita (upsert server-side).
 */
export function ComposeBox({
  initialContent,
  initialTags,
}: {
  initialContent: string;
  initialTags: string;
}) {
  const [state, formAction, pending] = useActionState(saveEntry, initialState);

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction} className="flex flex-col gap-3">
          <Textarea
            name="content"
            rows={4}
            placeholder="¿Qué hiciste hoy? Markdown soportado…"
            defaultValue={initialContent}
          />
          <div className="flex items-center gap-3">
            <Input
              name="tags"
              placeholder="tags: bug, aprendizaje…"
              defaultValue={initialTags}
              className="max-w-xs"
            />
            <Button type="submit" disabled={pending} className="ml-auto">
              {pending ? "Guardando…" : "Guardar entrada"}
            </Button>
          </div>
          {!state.ok && state.error ? (
            <p className="text-sm text-destructive">{state.error}</p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}

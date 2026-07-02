"use client";

import { useState, useCallback, useTransition } from "react";
import { KanbanColumn } from "./kanban-column";
import { moveDebtItem } from "@/lib/actions/debt-actions";
import type { DebtItem, DebtStatus } from "@/types/debt";
import { STATUSES } from "@/types/debt";
import { toast } from "sonner";

interface KanbanBoardProps {
  items: DebtItem[];
}

/** Column order for the Kanban – resolved & accepted are shown collapsed at the end */
const ACTIVE_STATUSES: DebtStatus[] = ["identified", "analyzed", "planned", "in_progress"];
const DONE_STATUSES: DebtStatus[] = ["resolved", "accepted"];

export function KanbanBoard({ items: initialItems }: KanbanBoardProps) {
  const [items, setItems] = useState(initialItems);
  const [dragOverColumn, setDragOverColumn] = useState<DebtStatus | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  const itemsByStatus = useCallback(
    (status: DebtStatus) => items.filter((item) => item.status === status),
    [items]
  );

  const handleDragStart = (e: React.DragEvent, item: DebtItem) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({ id: item._id, currentStatus: item.status }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, newStatus: DebtStatus) => {
    e.preventDefault();
    setDragOverColumn(null);

    const data = JSON.parse(e.dataTransfer.getData("text/plain")) as {
      id: string;
      currentStatus: DebtStatus;
    };

    if (data.currentStatus === newStatus) return;

    // Optimistic update
    setItems((prev) =>
      prev.map((item) => (item._id === data.id ? { ...item, status: newStatus } : item))
    );

    startTransition(async () => {
      const result = await moveDebtItem(data.id, newStatus);
      if (!result.success) {
        // Revert on failure
        setItems((prev) =>
          prev.map((item) =>
            item._id === data.id ? { ...item, status: data.currentStatus } : item
          )
        );
        toast.error(result.error || "Failed to move item");
      } else {
        toast.success(`Moved to ${newStatus.replace("_", " ")}`);
      }
    });
  };

  const doneCount = DONE_STATUSES.reduce((sum, s) => sum + itemsByStatus(s).length, 0);

  const visibleStatuses = showDone ? [...ACTIVE_STATUSES, ...DONE_STATUSES] : ACTIVE_STATUSES;

  return (
    <div className="flex flex-col gap-4">
      {/* Board */}
      <div className={`flex gap-4 overflow-x-auto pb-4 ${isPending ? "opacity-80" : ""}`}>
        {visibleStatuses.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            items={itemsByStatus(status)}
            onDragStart={handleDragStart}
            onDrop={handleDrop}
            isOver={dragOverColumn === status}
            onDragOver={(e) => {
              handleDragOver(e);
              setDragOverColumn(status);
            }}
            onDragLeave={() => setDragOverColumn(null)}
          />
        ))}
      </div>

      {/* Toggle Done Columns */}
      {doneCount > 0 && (
        <button
          onClick={() => setShowDone(!showDone)}
          className="self-start text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {showDone ? "▴ Hide" : "▾ Show"} completed items ({doneCount})
        </button>
      )}
    </div>
  );
}

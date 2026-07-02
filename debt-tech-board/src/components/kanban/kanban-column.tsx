"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { DebtCard } from "./debt-card";
import type { DebtItem, DebtStatus } from "@/types/debt";
import { STATUS_LABELS } from "@/types/debt";

interface KanbanColumnProps {
  status: DebtStatus;
  items: DebtItem[];
  onDragStart: (e: React.DragEvent, item: DebtItem) => void;
  onDrop: (e: React.DragEvent, status: DebtStatus) => void;
  isOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
}

const STATUS_HEADER_COLORS: Record<DebtStatus, string> = {
  identified: "border-t-slate-400",
  analyzed: "border-t-blue-400",
  planned: "border-t-violet-400",
  in_progress: "border-t-amber-400",
  resolved: "border-t-green-400",
  accepted: "border-t-gray-400",
};

export function KanbanColumn({
  status,
  items,
  onDragStart,
  onDrop,
  isOver,
  onDragOver,
  onDragLeave,
}: KanbanColumnProps) {
  return (
    <div
      className={`flex flex-col min-w-[280px] w-[300px] rounded-lg border-t-4 bg-muted/30 transition-colors ${
        STATUS_HEADER_COLORS[status]
      } ${isOver ? "bg-primary/5 ring-2 ring-primary/20" : ""}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, status)}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between p-3 pb-2">
        <h3 className="text-sm font-semibold text-muted-foreground">
          {STATUS_LABELS[status]}
        </h3>
        <Badge variant="secondary" className="text-xs font-mono">
          {items.length}
        </Badge>
      </div>

      {/* Cards */}
      <ScrollArea className="flex-1 px-2 pb-2">
        <div className="space-y-2 min-h-[100px]">
          {items.map((item) => (
            <DebtCard key={item._id} item={item} onDragStart={onDragStart} />
          ))}
          {items.length === 0 && (
            <div className="flex items-center justify-center h-24 text-xs text-muted-foreground border-2 border-dashed rounded-lg">
              Drop items here
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

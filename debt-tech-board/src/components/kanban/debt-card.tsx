"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { DebtItem } from "@/types/debt";
import {
  SEVERITY_COLORS,
  CATEGORY_ICONS,
  EFFORT_LABELS,
} from "@/types/debt";
import Link from "next/link";

interface DebtCardProps {
  item: DebtItem;
  onDragStart: (e: React.DragEvent, item: DebtItem) => void;
}

export function DebtCard({ item, onDragStart }: DebtCardProps) {
  const severityDot = SEVERITY_COLORS[item.severity];
  const categoryIcon = CATEGORY_ICONS[item.category];

  return (
    <Link href={`/items/${item._id}`}>
      <Card
        draggable
        onDragStart={(e) => onDragStart(e, item)}
        className="cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-primary/20 transition-all group border-l-4"
        style={{
          borderLeftColor:
            item.severity === "critical"
              ? "#ef4444"
              : item.severity === "high"
                ? "#f97316"
                : item.severity === "medium"
                  ? "#eab308"
                  : "#22c55e",
        }}
      >
        <CardHeader className="p-3 pb-1">
          <div className="flex items-start gap-2">
            <Tooltip>
              <TooltipTrigger>
                <span
                  className={`inline-block w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${severityDot}`}
                />
              </TooltipTrigger>
              <TooltipContent className="capitalize">{item.severity}</TooltipContent>
            </Tooltip>
            <span className="text-sm font-medium leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {item.title}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-3 pt-1 space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{categoryIcon}</span>
            <span className="capitalize">{item.category}</span>
            <span className="mx-1">·</span>
            <span>{item.area}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex gap-1">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                Impact {item.impact}
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                {EFFORT_LABELS[item.effort]}
              </Badge>
            </div>
          </div>

          {item.assignee && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>👤</span>
              <span>@{item.assignee}</span>
            </div>
          )}

          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {item.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">
                  {tag}
                </Badge>
              ))}
              {item.tags.length > 3 && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  +{item.tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

"use client";

import { Badge } from "@/components/ui/badge";
import type { DebtItem } from "@/types/debt";
import { SEVERITY_COLORS, CATEGORY_ICONS, SEVERITY_LABELS } from "@/types/debt";

interface StatsBarProps {
  items: DebtItem[];
}

export function StatsBar({ items }: StatsBarProps) {
  const total = items.length;
  const critical = items.filter((i) => i.severity === "critical" && i.status !== "resolved" && i.status !== "accepted").length;
  const unassigned = items.filter((i) => !i.assignee && i.status !== "resolved" && i.status !== "accepted").length;
  const resolvedThisMonth = items.filter((i) => {
    if (!i.resolvedAt) return false;
    const now = new Date();
    const resolved = new Date(i.resolvedAt);
    return resolved.getMonth() === now.getMonth() && resolved.getFullYear() === now.getFullYear();
  }).length;

  const severityCounts = (["critical", "high", "medium", "low"] as const).map((s) => ({
    severity: s,
    count: items.filter((i) => i.severity === s && i.status !== "resolved" && i.status !== "accepted").length,
  }));

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-muted/30 rounded-lg border text-sm">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Total:</span>
        <Badge variant="outline" className="font-mono">{total}</Badge>
      </div>

      <div className="h-4 w-px bg-border" />

      {severityCounts.map(({ severity, count }) => (
        <div key={severity} className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${SEVERITY_COLORS[severity]}`} />
          <span className="text-muted-foreground capitalize">{SEVERITY_LABELS[severity]}:</span>
          <span className="font-mono font-medium">{count}</span>
        </div>
      ))}

      <div className="h-4 w-px bg-border" />

      {critical > 0 && (
        <div className="flex items-center gap-1 text-red-500">
          <span>⚠️</span>
          <span className="font-medium">{critical} critical</span>
        </div>
      )}

      {unassigned > 0 && (
        <div className="flex items-center gap-1 text-muted-foreground">
          <span>👤</span>
          <span>{unassigned} unassigned</span>
        </div>
      )}

      <div className="flex items-center gap-1 text-muted-foreground">
        <span>✅</span>
        <span>{resolvedThisMonth} resolved this month</span>
      </div>
    </div>
  );
}

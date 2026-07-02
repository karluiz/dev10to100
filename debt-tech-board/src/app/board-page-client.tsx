"use client";

import { useState, useMemo } from "react";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { StatsBar } from "@/components/kanban/stats-bar";
import { FilterBar } from "@/components/kanban/filter-bar";
import type { DebtItem, DebtCategory, Severity } from "@/types/debt";

interface BoardPageClientProps {
  items: DebtItem[];
}

export function BoardPageClient({ items }: BoardPageClientProps) {
  const [filters, setFilters] = useState<{
    category?: DebtCategory;
    severity?: Severity;
    search?: string;
  }>({});

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filters.category && item.category !== filters.category) return false;
      if (filters.severity && item.severity !== filters.severity) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !item.title.toLowerCase().includes(q) &&
          !item.description.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [items, filters]);

  return (
    <div className="p-6 space-y-6">
      {/* Stats */}
      <StatsBar items={items} />

      {/* Filters */}
      <FilterBar onFilterChange={setFilters} />

      {/* Kanban Board */}
      <KanbanBoard items={filteredItems} />
    </div>
  );
}

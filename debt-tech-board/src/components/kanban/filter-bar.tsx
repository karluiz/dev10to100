"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  DEBT_CATEGORIES,
  SEVERITIES,
  CATEGORY_LABELS,
  SEVERITY_LABELS,
  type DebtCategory,
  type Severity,
} from "@/types/debt";

interface FilterBarProps {
  onFilterChange: (filters: {
    category?: DebtCategory;
    severity?: Severity;
    search?: string;
  }) => void;
}

export function FilterBar({ onFilterChange }: FilterBarProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [severity, setSeverity] = useState<string>("all");

  const handleChange = (
    newSearch?: string,
    newCategory?: string,
    newSeverity?: string
  ) => {
    const s = newSearch ?? search;
    const c = newCategory ?? category;
    const sev = newSeverity ?? severity;

    onFilterChange({
      search: s || undefined,
      category: c !== "all" ? (c as DebtCategory) : undefined,
      severity: sev !== "all" ? (sev as Severity) : undefined,
    });
  };

  const handleReset = () => {
    setSearch("");
    setCategory("all");
    setSeverity("all");
    onFilterChange({});
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        placeholder="🔍 Search items..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          handleChange(e.target.value);
        }}
        className="w-64"
      />

      <Select
        value={category}
        onValueChange={(val: string | null) => {
          if (!val) return;
          setCategory(val);
          handleChange(undefined, val);
        }}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {DEBT_CATEGORIES.map((c) => (
            <SelectItem key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={severity}
        onValueChange={(val: string | null) => {
          if (!val) return;
          setSeverity(val);
          handleChange(undefined, undefined, val);
        }}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Severity" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Severities</SelectItem>
          {SEVERITIES.map((s) => (
            <SelectItem key={s} value={s}>
              {SEVERITY_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button variant="ghost" size="sm" onClick={handleReset}>
        Reset
      </Button>
    </div>
  );
}

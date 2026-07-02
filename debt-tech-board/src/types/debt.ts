export const DEBT_CATEGORIES = [
  "code",
  "architecture",
  "testing",
  "infrastructure",
  "documentation",
  "dependency",
] as const;

export type DebtCategory = (typeof DEBT_CATEGORIES)[number];

export const SEVERITIES = ["critical", "high", "medium", "low"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const STATUSES = [
  "identified",
  "analyzed",
  "planned",
  "in_progress",
  "resolved",
  "accepted",
] as const;
export type DebtStatus = (typeof STATUSES)[number];

export const EFFORTS = ["xs", "s", "m", "l", "xl"] as const;
export type Effort = (typeof EFFORTS)[number];

export interface DebtNote {
  _id: string;
  author: string;
  content: string;
  createdAt: Date;
}

export interface DebtItem {
  _id: string;
  title: string;
  description: string;
  category: DebtCategory;
  severity: Severity;
  status: DebtStatus;
  effort: Effort;
  impact: number;
  area: string;
  tags: string[];
  assignee?: string;
  reporter: string;
  linkedPRs: string[];
  linkedIssues: string[];
  notes: DebtNote[];
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  dueDate?: Date;
}

export interface DebtFilters {
  category?: DebtCategory;
  severity?: Severity;
  status?: DebtStatus;
  assignee?: string;
  area?: string;
  search?: string;
}

/** Labels visibles en UI */
export const CATEGORY_LABELS: Record<DebtCategory, string> = {
  code: "Code",
  architecture: "Architecture",
  testing: "Testing",
  infrastructure: "Infrastructure",
  documentation: "Documentation",
  dependency: "Dependency",
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const STATUS_LABELS: Record<DebtStatus, string> = {
  identified: "Identified",
  analyzed: "Analyzed",
  planned: "Planned",
  in_progress: "In Progress",
  resolved: "Resolved",
  accepted: "Accepted",
};

export const EFFORT_LABELS: Record<Effort, string> = {
  xs: "XS",
  s: "S",
  m: "M",
  l: "L",
  xl: "XL",
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

export const CATEGORY_ICONS: Record<DebtCategory, string> = {
  code: "💻",
  architecture: "🏛️",
  testing: "🧪",
  infrastructure: "⚙️",
  documentation: "📝",
  dependency: "📦",
};

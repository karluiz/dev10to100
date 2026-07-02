export const PROMPT_CATEGORIES = [
  "coding",
  "writing",
  "analysis",
  "creative",
  "system",
  "conversation",
  "extraction",
  "translation",
  "other",
] as const;

export type PromptCategory = (typeof PROMPT_CATEGORIES)[number];

export interface PromptVariable {
  name: string;
  description: string;
  defaultValue?: string;
  required: boolean;
}

export interface PromptVersion {
  version: number;
  content: string;
  changelog: string;
  createdAt: Date;
  author: string;
}

export interface Prompt {
  _id: string;
  title: string;
  slug: string;
  content: string;
  description: string;
  category: PromptCategory;
  tags: string[];
  variables: PromptVariable[];
  model: string;
  provider: string;
  temperature?: number;
  maxTokens?: number;
  rating: number;
  ratingCount: number;
  usageCount: number;
  isFavorite: boolean;
  isPublic: boolean;
  author: string;
  version: number;
  versions: PromptVersion[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PromptCollection {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  promptIds: string[];
  author: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PromptFilters {
  category?: PromptCategory;
  search?: string;
  isFavorite?: boolean;
  tags?: string[];
}

export const CATEGORY_LABELS: Record<PromptCategory, string> = {
  coding: "Coding",
  writing: "Writing",
  analysis: "Analysis",
  creative: "Creative",
  system: "System",
  conversation: "Conversation",
  extraction: "Extraction",
  translation: "Translation",
  other: "Other",
};

export const CATEGORY_ICONS: Record<PromptCategory, string> = {
  coding: "💻",
  writing: "✍️",
  analysis: "📊",
  creative: "💡",
  system: "⚙️",
  conversation: "💬",
  extraction: "📤",
  translation: "🌐",
  other: "📋",
};

export const CATEGORY_COLORS: Record<PromptCategory, string> = {
  coding: "bg-purple-500",
  writing: "bg-blue-500",
  analysis: "bg-orange-500",
  creative: "bg-red-500",
  system: "bg-green-500",
  conversation: "bg-cyan-500",
  extraction: "bg-amber-500",
  translation: "bg-teal-500",
  other: "bg-gray-500",
};

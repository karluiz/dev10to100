import mongoose, { Schema } from "mongoose";
import type { PromptCategory, PromptVariable, PromptVersion } from "@/types/prompt";

export interface IPrompt {
  _id: mongoose.Types.ObjectId;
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

const VariableSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    defaultValue: { type: String },
    required: { type: Boolean, default: true },
  },
  { _id: false }
);

const VersionSchema = new Schema(
  {
    version: { type: Number, required: true },
    content: { type: String, required: true },
    changelog: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
    author: { type: String, required: true },
  },
  { _id: false }
);

const PromptSchema = new Schema<IPrompt>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String, required: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["coding", "writing", "analysis", "creative", "system", "conversation", "extraction", "translation", "other"],
      required: true,
    },
    tags: [{ type: String }],
    variables: [VariableSchema],
    model: { type: String, default: "any" },
    provider: { type: String, default: "any" },
    temperature: { type: Number },
    maxTokens: { type: Number },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    usageCount: { type: Number, default: 0 },
    isFavorite: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: true },
    author: { type: String, required: true },
    version: { type: Number, default: 1 },
    versions: [VersionSchema],
  },
  { timestamps: true }
);

PromptSchema.index({ category: 1 });
PromptSchema.index({ tags: 1 });
PromptSchema.index({ isFavorite: 1 });

export const PromptModel =
  mongoose.models.Prompt || mongoose.model<IPrompt>("Prompt", PromptSchema);

import mongoose, { Schema, type Document } from "mongoose";
import type { DebtCategory, Severity, DebtStatus, Effort } from "@/types/debt";

export interface IDebtItem extends Document {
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
  notes: {
    _id: mongoose.Types.ObjectId;
    author: string;
    content: string;
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  dueDate?: Date;
}

const NoteSchema = new Schema(
  {
    author: { type: String, required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const DebtItemSchema = new Schema<IDebtItem>(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["code", "architecture", "testing", "infrastructure", "documentation", "dependency"],
      required: true,
    },
    severity: {
      type: String,
      enum: ["critical", "high", "medium", "low"],
      required: true,
    },
    status: {
      type: String,
      enum: ["identified", "analyzed", "planned", "in_progress", "resolved", "accepted"],
      default: "identified",
    },
    effort: {
      type: String,
      enum: ["xs", "s", "m", "l", "xl"],
      required: true,
    },
    impact: { type: Number, required: true, min: 1, max: 10 },
    area: { type: String, required: true },
    tags: [{ type: String }],
    assignee: { type: String },
    reporter: { type: String, required: true },
    linkedPRs: [{ type: String }],
    linkedIssues: [{ type: String }],
    notes: [NoteSchema],
    resolvedAt: { type: Date },
    dueDate: { type: Date },
  },
  {
    timestamps: true,
  }
);

DebtItemSchema.index({ status: 1 });
DebtItemSchema.index({ severity: 1 });
DebtItemSchema.index({ category: 1 });

export const DebtItemModel =
  mongoose.models.DebtItem || mongoose.model<IDebtItem>("DebtItem", DebtItemSchema);

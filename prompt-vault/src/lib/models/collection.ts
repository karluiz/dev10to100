import mongoose, { Schema, type Document } from "mongoose";

export interface ICollection extends Document {
  name: string;
  description: string;
  icon: string;
  color: string;
  promptIds: mongoose.Types.ObjectId[];
  author: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CollectionSchema = new Schema<ICollection>(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "📁" },
    color: { type: String, default: "#6366f1" },
    promptIds: [{ type: Schema.Types.ObjectId, ref: "Prompt" }],
    author: { type: String, required: true },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CollectionModel =
  mongoose.models.Collection || mongoose.model<ICollection>("Collection", CollectionSchema);

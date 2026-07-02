"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { DebtItemModel } from "@/lib/models/debt-item";
import { createDebtSchema } from "@/lib/validators/debt-schema";
import type { DebtItem, DebtStatus, DebtFilters } from "@/types/debt";

function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

export async function createDebtItem(formData: FormData): Promise<{ success: boolean; error?: string; id?: string }> {
  try {
    await connectDB();

    const raw = Object.fromEntries(formData.entries());
    const parsed = createDebtSchema.safeParse(raw);

    if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map((e) => e.message).join(", ") };
    }

    const data = parsed.data;
    const item = await DebtItemModel.create({
      ...data,
      assignee: data.assignee || undefined,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    });

    revalidatePath("/");
    return { success: true, id: item._id.toString() };
  } catch {
    return { success: false, error: "Failed to create item" };
  }
}

export async function updateDebtItem(
  id: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  try {
    await connectDB();

    const raw = Object.fromEntries(formData.entries());
    const parsed = createDebtSchema.safeParse(raw);

    if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map((e) => e.message).join(", ") };
    }

    const data = parsed.data;
    await DebtItemModel.findByIdAndUpdate(id, {
      ...data,
      assignee: data.assignee || undefined,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    });

    revalidatePath("/");
    revalidatePath(`/items/${id}`);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update item" };
  }
}

export async function deleteDebtItem(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await connectDB();
    await DebtItemModel.findByIdAndDelete(id);
    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete item" };
  }
}

export async function getDebtItem(id: string): Promise<DebtItem | null> {
  await connectDB();
  const item = await DebtItemModel.findById(id).lean();
  if (!item) return null;
  return serialize<DebtItem>(item);
}

export async function listDebtItems(filters?: DebtFilters): Promise<DebtItem[]> {
  await connectDB();

  const query: Record<string, unknown> = {};

  if (filters?.category) query.category = filters.category;
  if (filters?.severity) query.severity = filters.severity;
  if (filters?.status) query.status = filters.status;
  if (filters?.assignee) query.assignee = filters.assignee;
  if (filters?.area) query.area = filters.area;
  if (filters?.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: "i" } },
      { description: { $regex: filters.search, $options: "i" } },
    ];
  }

  const items = await DebtItemModel.find(query).sort({ createdAt: -1 }).lean();
  return serialize<DebtItem[]>(items);
}

export async function moveDebtItem(
  id: string,
  newStatus: DebtStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    await connectDB();

    const update: Record<string, unknown> = { status: newStatus };
    if (newStatus === "resolved") {
      update.resolvedAt = new Date();
    }

    await DebtItemModel.findByIdAndUpdate(id, update);
    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to move item" };
  }
}

export async function addNote(
  itemId: string,
  content: string,
  author: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await connectDB();
    await DebtItemModel.findByIdAndUpdate(itemId, {
      $push: {
        notes: { author, content, createdAt: new Date() },
      },
    });
    revalidatePath(`/items/${itemId}`);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to add note" };
  }
}

export async function getDebtStats(): Promise<{
  total: number;
  bySeverity: Record<string, number>;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
}> {
  await connectDB();

  const items = await DebtItemModel.find().lean();
  const total = items.length;

  const bySeverity: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  const byCategory: Record<string, number> = {};

  for (const item of items) {
    bySeverity[item.severity] = (bySeverity[item.severity] || 0) + 1;
    byStatus[item.status] = (byStatus[item.status] || 0) + 1;
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  }

  return { total, bySeverity, byStatus, byCategory };
}

export async function seedSampleData(): Promise<{ success: boolean; count: number }> {
  await connectDB();

  const count = await DebtItemModel.countDocuments();
  if (count > 0) return { success: true, count };

  const sampleItems = [
    {
      title: "Migrate v2 API to v3 endpoints",
      description: "The v2 API uses deprecated patterns and needs migration to v3 REST conventions with proper error handling.",
      category: "architecture",
      severity: "critical",
      status: "identified",
      effort: "xl",
      impact: 9,
      area: "payments-service",
      tags: ["legacy", "breaking-change", "api"],
      reporter: "carlos",
      assignee: "carlos",
    },
    {
      title: "No error boundaries in payment flow",
      description: "Payment processing flow lacks proper error boundaries. Uncaught exceptions crash the entire checkout.",
      category: "code",
      severity: "critical",
      status: "identified",
      effort: "m",
      impact: 8,
      area: "payments-service",
      tags: ["error-handling", "reliability"],
      reporter: "maria",
    },
    {
      title: "Flaky tests in CI pipeline",
      description: "About 15% of test runs fail due to timing issues in integration tests. Need to add proper waits and mocks.",
      category: "testing",
      severity: "medium",
      status: "analyzed",
      effort: "m",
      impact: 5,
      area: "ci-cd",
      tags: ["flaky", "ci", "testing"],
      reporter: "juan",
      assignee: "juan",
    },
    {
      title: "Circular dependencies in core modules",
      description: "Core service modules have circular imports causing hard-to-debug initialization issues.",
      category: "architecture",
      severity: "high",
      status: "analyzed",
      effort: "l",
      impact: 7,
      area: "core",
      tags: ["imports", "modules", "refactor"],
      reporter: "maria",
    },
    {
      title: "Decouple auth module from payments",
      description: "Auth module is tightly coupled to payments. Needs dependency inversion for testability.",
      category: "architecture",
      severity: "high",
      status: "planned",
      effort: "l",
      impact: 7,
      area: "auth",
      tags: ["coupling", "testability"],
      reporter: "carlos",
      assignee: "maria",
    },
    {
      title: "Add integration tests for checkout",
      description: "Checkout flow has zero integration test coverage. Only unit tests exist for individual functions.",
      category: "testing",
      severity: "medium",
      status: "planned",
      effort: "m",
      impact: 6,
      area: "checkout",
      tags: ["testing", "coverage"],
      reporter: "juan",
    },
    {
      title: "Update outdated dependencies",
      description: "17 npm packages have major version bumps available. 3 have known CVEs.",
      category: "dependency",
      severity: "medium",
      status: "in_progress",
      effort: "s",
      impact: 5,
      area: "global",
      tags: ["deps", "security", "npm"],
      reporter: "carlos",
      assignee: "juan",
    },
    {
      title: "Replace console.log with structured logger",
      description: "Production code uses console.log everywhere. Need structured logging with levels and context.",
      category: "code",
      severity: "low",
      status: "identified",
      effort: "m",
      impact: 4,
      area: "global",
      tags: ["logging", "observability"],
      reporter: "maria",
    },
    {
      title: "API docs are outdated",
      description: "OpenAPI spec hasn't been updated since v2. Several endpoints are missing or incorrectly documented.",
      category: "documentation",
      severity: "low",
      status: "identified",
      effort: "s",
      impact: 3,
      area: "api",
      tags: ["openapi", "docs"],
      reporter: "juan",
    },
    {
      title: "Docker build takes 8 minutes",
      description: "Multi-stage Docker build is not optimized. Layer caching is broken by COPY order.",
      category: "infrastructure",
      severity: "medium",
      status: "resolved",
      effort: "s",
      impact: 4,
      area: "ci-cd",
      tags: ["docker", "performance", "ci"],
      reporter: "carlos",
      assignee: "carlos",
      resolvedAt: new Date("2025-06-15"),
    },
  ];

  await DebtItemModel.insertMany(sampleItems);
  return { success: true, count: sampleItems.length };
}

"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { PromptModel } from "@/lib/models/prompt";
import { createPromptSchema } from "@/lib/validators/prompt-schema";
import { extractVariables, slugify } from "@/lib/template-engine";
import type { Prompt, PromptCategory } from "@/types/prompt";

function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

export async function createPrompt(
  formData: FormData
): Promise<{ success: boolean; error?: string; slug?: string }> {
  try {
    await connectDB();

    const raw = Object.fromEntries(formData.entries());
    const parsed = createPromptSchema.safeParse(raw);

    if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map((e) => e.message).join(", ") };
    }

    const data = parsed.data;
    const vars = extractVariables(data.content);
    let slug = slugify(data.title);

    // Ensure slug uniqueness
    const existing = await PromptModel.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const prompt = await PromptModel.create({
      ...data,
      slug,
      variables: vars.map((name) => ({
        name,
        description: "",
        required: true,
      })),
      version: 1,
      versions: [
        {
          version: 1,
          content: data.content,
          changelog: "Initial version",
          createdAt: new Date(),
          author: data.author,
        },
      ],
    });

    revalidatePath("/");
    return { success: true, slug: prompt.slug };
  } catch {
    return { success: false, error: "Failed to create prompt" };
  }
}

export async function updatePrompt(
  slug: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  try {
    await connectDB();

    const raw = Object.fromEntries(formData.entries());
    const parsed = createPromptSchema.safeParse(raw);

    if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map((e) => e.message).join(", ") };
    }

    const data = parsed.data;
    const vars = extractVariables(data.content);

    const existing = await PromptModel.findOne({ slug });
    if (!existing) return { success: false, error: "Prompt not found" };

    const contentChanged = existing.content !== data.content;
    const newVersion = contentChanged ? existing.version + 1 : existing.version;

    const update: Record<string, unknown> = {
      ...data,
      variables: vars.map((name) => ({
        name,
        description: "",
        required: true,
      })),
      version: newVersion,
    };

    if (contentChanged) {
      update.$push = {
        versions: {
          version: newVersion,
          content: data.content,
          changelog: `Updated to v${newVersion}`,
          createdAt: new Date(),
          author: data.author,
        },
      };
    }

    if (contentChanged) {
      await PromptModel.findOneAndUpdate({ slug }, {
        ...data,
        variables: vars.map((name) => ({ name, description: "", required: true })),
        version: newVersion,
        $push: {
          versions: {
            version: newVersion,
            content: data.content,
            changelog: `Updated to v${newVersion}`,
            createdAt: new Date(),
            author: data.author,
          },
        },
      });
    } else {
      await PromptModel.findOneAndUpdate({ slug }, {
        ...data,
        variables: vars.map((name) => ({ name, description: "", required: true })),
      });
    }

    revalidatePath("/");
    revalidatePath(`/prompts/${slug}`);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update prompt" };
  }
}

export async function deletePrompt(slug: string): Promise<{ success: boolean; error?: string }> {
  try {
    await connectDB();
    await PromptModel.findOneAndDelete({ slug });
    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete prompt" };
  }
}

export async function getPromptBySlug(slug: string): Promise<Prompt | null> {
  await connectDB();
  const prompt = await PromptModel.findOne({ slug }).lean();
  if (!prompt) return null;
  return serialize<Prompt>(prompt);
}

export async function listPrompts(filters?: {
  category?: PromptCategory;
  search?: string;
  isFavorite?: boolean;
}): Promise<Prompt[]> {
  await connectDB();

  const query: Record<string, unknown> = {};

  if (filters?.category) query.category = filters.category;
  if (filters?.isFavorite) query.isFavorite = true;
  if (filters?.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: "i" } },
      { description: { $regex: filters.search, $options: "i" } },
      { content: { $regex: filters.search, $options: "i" } },
      { tags: { $regex: filters.search, $options: "i" } },
    ];
  }

  const prompts = await PromptModel.find(query).sort({ updatedAt: -1 }).lean();
  return serialize<Prompt[]>(prompts);
}

export async function toggleFavorite(slug: string): Promise<{ success: boolean; isFavorite: boolean }> {
  try {
    await connectDB();
    const prompt = await PromptModel.findOne({ slug });
    if (!prompt) return { success: false, isFavorite: false };

    prompt.isFavorite = !prompt.isFavorite;
    await prompt.save();

    revalidatePath("/");
    revalidatePath(`/prompts/${slug}`);
    revalidatePath("/favorites");
    return { success: true, isFavorite: prompt.isFavorite };
  } catch {
    return { success: false, isFavorite: false };
  }
}

export async function incrementUsage(slug: string): Promise<void> {
  await connectDB();
  await PromptModel.findOneAndUpdate({ slug }, { $inc: { usageCount: 1 } });
}

export async function ratePrompt(slug: string, rating: number): Promise<{ success: boolean }> {
  try {
    await connectDB();
    const prompt = await PromptModel.findOne({ slug });
    if (!prompt) return { success: false };

    const newCount = prompt.ratingCount + 1;
    const newRating = (prompt.rating * prompt.ratingCount + rating) / newCount;

    prompt.rating = Math.round(newRating * 10) / 10;
    prompt.ratingCount = newCount;
    await prompt.save();

    revalidatePath(`/prompts/${slug}`);
    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function seedSamplePrompts(): Promise<{ success: boolean; count: number }> {
  await connectDB();
  const count = await PromptModel.countDocuments();
  if (count > 0) return { success: true, count };

  const samplePrompts = [
    {
      title: "Code Review Expert",
      slug: "code-review-expert",
      content:
        "You are an expert {{language}} code reviewer.\n\nReview the following code for:\n- Bug risks\n- Performance issues\n- {{focus_area}}\n- Best practices\n\nContext: {{context}}\n\nOutput format: {{format}}",
      description: "Thorough code review with customizable focus areas and output format",
      category: "coding",
      tags: ["review", "code-quality", "best-practices"],
      variables: [
        { name: "language", description: "Programming language", defaultValue: "TypeScript", required: true },
        { name: "focus_area", description: "Additional focus area", defaultValue: "Security vulnerabilities", required: true },
        { name: "context", description: "Code context", required: true },
        { name: "format", description: "Output format", defaultValue: "Markdown with code blocks", required: true },
      ],
      model: "claude-3.5-sonnet",
      provider: "anthropic",
      temperature: 0.3,
      author: "carlos",
      rating: 4.8,
      ratingCount: 23,
      usageCount: 156,
      isFavorite: true,
      version: 3,
      versions: [
        { version: 1, content: "Review this code...", changelog: "Initial version", createdAt: new Date("2025-05-20"), author: "carlos" },
        { version: 2, content: "You are an expert code reviewer...", changelog: "Added security focus", createdAt: new Date("2025-06-05"), author: "carlos" },
        { version: 3, content: "You are an expert {{language}} code reviewer...", changelog: "Added template variables", createdAt: new Date("2025-06-28"), author: "carlos" },
      ],
    },
    {
      title: "Blog Post Generator",
      slug: "blog-post-generator",
      content:
        "Generate a blog post about {{topic}} for {{audience}}.\n\nRequirements:\n- Catchy, SEO-optimized title\n- 3 key takeaways at the top\n- {{tone}} tone\n- Include practical examples\n- End with a clear call to action\n\nLength: approximately {{word_count}} words.",
      description: "Generate structured blog posts with SEO optimization and customizable tone",
      category: "writing",
      tags: ["blog", "seo", "content"],
      variables: [
        { name: "topic", description: "Blog topic", required: true },
        { name: "audience", description: "Target audience", defaultValue: "developers", required: true },
        { name: "tone", description: "Writing tone", defaultValue: "professional yet approachable", required: true },
        { name: "word_count", description: "Target word count", defaultValue: "1500", required: true },
      ],
      model: "gpt-4",
      provider: "openai",
      temperature: 0.7,
      author: "maria",
      rating: 4.9,
      ratingCount: 45,
      usageCount: 234,
      isFavorite: true,
      version: 5,
      versions: [
        { version: 1, content: "Write a blog post...", changelog: "Initial version", createdAt: new Date("2025-04-10"), author: "maria" },
      ],
    },
    {
      title: "Agent Config Template",
      slug: "agent-config-template",
      content:
        "You are {{role}}.\n\nYour personality is {{tone}}.\n\nYou help users with {{domain}}.\n\nRules:\n1. Always stay in character\n2. If unsure, say so honestly\n3. Provide actionable advice\n4. Use {{language}} for responses",
      description: "Configure an AI agent with role, personality, and domain constraints",
      category: "system",
      tags: ["agent", "system-prompt", "configuration"],
      variables: [
        { name: "role", description: "Agent role", required: true },
        { name: "tone", description: "Personality/tone", defaultValue: "professional and helpful", required: true },
        { name: "domain", description: "Domain of expertise", required: true },
        { name: "language", description: "Response language", defaultValue: "English", required: true },
      ],
      model: "any",
      provider: "any",
      author: "carlos",
      rating: 4.5,
      ratingCount: 12,
      usageCount: 89,
      version: 1,
      versions: [
        { version: 1, content: "You are {{role}}...", changelog: "Initial version", createdAt: new Date("2025-06-01"), author: "carlos" },
      ],
    },
    {
      title: "Debug Helper",
      slug: "debug-helper",
      content:
        "I have a bug in my {{language}} code.\n\nHere's what happens:\n- Expected: {{expected}}\n- Actual: {{actual}}\n\nRelevant code:\n```{{language}}\n{{code}}\n```\n\nPlease:\n1. Identify the root cause\n2. Explain why it happens\n3. Provide a fix with code\n4. Suggest how to prevent this in the future",
      description: "Structured debugging assistance with root cause analysis",
      category: "coding",
      tags: ["debugging", "troubleshooting"],
      variables: [
        { name: "language", description: "Programming language", required: true },
        { name: "expected", description: "Expected behavior", required: true },
        { name: "actual", description: "Actual behavior", required: true },
        { name: "code", description: "The buggy code", required: true },
      ],
      model: "any",
      provider: "any",
      author: "juan",
      rating: 4.1,
      ratingCount: 19,
      usageCount: 92,
      version: 1,
      versions: [
        { version: 1, content: "I have a bug...", changelog: "Initial version", createdAt: new Date("2025-06-15"), author: "juan" },
      ],
    },
    {
      title: "Brainstorm Framework",
      slug: "brainstorm-framework",
      content:
        "Generate {{count}} creative ideas for solving: {{problem}}\n\nUse these frameworks:\n- SCAMPER (Substitute, Combine, Adapt, Modify, Put to other uses, Eliminate, Reverse)\n- Six Thinking Hats\n- First Principles thinking\n\nFor each idea:\n1. One-line summary\n2. How it works (2-3 sentences)\n3. Pros and cons\n4. Feasibility score (1-5)\n\nConstraints: {{constraints}}",
      description: "Structured brainstorming using proven creativity frameworks",
      category: "creative",
      tags: ["brainstorming", "ideation", "frameworks"],
      variables: [
        { name: "count", description: "Number of ideas", defaultValue: "10", required: true },
        { name: "problem", description: "Problem to solve", required: true },
        { name: "constraints", description: "Any constraints", defaultValue: "None", required: false },
      ],
      model: "gpt-4",
      provider: "openai",
      temperature: 0.9,
      author: "maria",
      rating: 4.7,
      ratingCount: 34,
      usageCount: 178,
      isFavorite: true,
      version: 4,
      versions: [
        { version: 1, content: "Generate ideas...", changelog: "Initial version", createdAt: new Date("2025-03-01"), author: "maria" },
      ],
    },
    {
      title: "Data Summary Prompt",
      slug: "data-summary-prompt",
      content:
        "Analyze this dataset and provide a comprehensive summary:\n\n{{data}}\n\nInclude:\n1. Key statistics and patterns\n2. Notable outliers or anomalies\n3. Trends over time (if applicable)\n4. {{additional_analysis}}\n5. Actionable recommendations\n\nFormat: {{output_format}}",
      description: "Structured data analysis and summary with customizable outputs",
      category: "analysis",
      tags: ["data", "analysis", "summary"],
      variables: [
        { name: "data", description: "The dataset to analyze", required: true },
        { name: "additional_analysis", description: "Additional analysis to perform", defaultValue: "Correlation analysis", required: false },
        { name: "output_format", description: "Output format", defaultValue: "Markdown with tables", required: true },
      ],
      model: "gpt-4",
      provider: "openai",
      author: "ana",
      rating: 4.2,
      ratingCount: 8,
      usageCount: 67,
      version: 2,
      versions: [
        { version: 1, content: "Analyze this data...", changelog: "Initial", createdAt: new Date("2025-05-01"), author: "ana" },
      ],
    },
  ];

  await PromptModel.insertMany(samplePrompts);
  return { success: true, count: samplePrompts.length };
}

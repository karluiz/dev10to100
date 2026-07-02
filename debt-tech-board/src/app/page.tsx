import { listDebtItems, seedSampleData } from "@/lib/actions/debt-actions";
import { BoardPageClient } from "./board-page-client";

export default async function HomePage() {
  // Seed sample data on first load
  await seedSampleData();

  const items = await listDebtItems();

  return <BoardPageClient items={items} />;
}

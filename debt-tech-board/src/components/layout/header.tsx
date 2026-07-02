import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="flex items-center justify-between px-6 h-14">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span>🏗️</span>
          <span>Debt Tech Board</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="sm">
              Board
            </Button>
          </Link>
          <Link href="/items/new">
            <Button size="sm">+ New Item</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="flex items-center justify-between px-6 h-14">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span>🔐</span>
          <span>Prompt Vault</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="sm">
              Library
            </Button>
          </Link>
          <Link href="/favorites">
            <Button variant="ghost" size="sm">
              ⭐ Favorites
            </Button>
          </Link>
          <Link href="/prompts/new">
            <Button size="sm">+ New Prompt</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}

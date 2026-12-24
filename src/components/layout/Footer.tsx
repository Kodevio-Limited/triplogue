import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border/80 bg-card/60">
      <div className="container flex flex-col items-center justify-between gap-4 py-10 text-sm text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2 text-foreground">
          <Compass className="h-4 w-4 text-accent" />
          <span className="font-serif font-semibold">TripLogue</span>
          <span className="text-muted-foreground">
            - Honest travel stories & real budgets.
          </span>
        </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/" className="hover:text-foreground">
              Explore
            </Link>
            <Link href="/dashboard/new" className="hover:text-foreground">
              Write a Story
            </Link>
            <Link href="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms of Service
            </Link>
          </div>
        </div>
    </footer>
  );
}

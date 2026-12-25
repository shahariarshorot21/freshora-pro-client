
import Link from "next/link";
import { Leaf } from "lucide-react";

interface LogoProps {
  light?: boolean;
}

export function Logo({ light = false }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="FresHora Home"
      className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight no-underline"
    >
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Leaf className="h-5 w-5" />
      </span>

      <span className={light ? "text-white" : "text-foreground"}>
        Fres<span className="text-primary">Hora</span>
      </span>
    </Link>
  );
}

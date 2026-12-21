import Link from "next/link";
import { Leaf } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Leaf className="h-5 w-5" />
      </span>
      <span className={light ? "text-white" : "text-foreground"}>
        Fres<span className="text-primary">Hora</span>
      </span>
    </Link>
  );
}

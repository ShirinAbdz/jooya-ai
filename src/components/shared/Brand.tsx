import { BadgeCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Brand({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 font-bold", className)}
    >
      <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-primary">
        <BadgeCheck className="size-4.5" />
      </span>
      <span className="text-lg tracking-tight">Jooya</span>
    </Link>
  );
}

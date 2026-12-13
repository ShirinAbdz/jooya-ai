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
      className={cn("group inline-flex items-center gap-2 font-bold", className)}
    >
      <span className="flex size-7 items-center justify-center rounded-full bg-brand-gradient text-white shadow-md shadow-primary/30 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
        <BadgeCheck className="size-4.5" />
      </span>
      <span className="text-lg tracking-tight">Jooya</span>
    </Link>
  );
}

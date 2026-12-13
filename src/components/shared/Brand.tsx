import Image from "next/image";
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
      {/* The logo is dark violet, so it turns white in the dark theme. */}
      <Image
        src="/jooya-wordmark.png"
        alt="Jooya"
        width={528}
        height={200}
        priority
        className="h-7 w-auto transition-transform duration-300 group-hover:scale-105 dark:brightness-0 dark:invert"
      />
    </Link>
  );
}

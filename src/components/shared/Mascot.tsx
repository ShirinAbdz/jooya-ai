import { Bot } from "lucide-react";
import { cn } from "@/lib/utils";

/** Friendly illustration used on AI / onboarding screens. */
export function Mascot({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative mx-auto flex size-40 items-center justify-center",
        className,
      )}
    >
      <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl" />
      <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary/20 to-primary/5" />
      <div className="relative flex size-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg shadow-primary/30">
        <Bot className="size-12" />
      </div>
      <span className="absolute end-3 top-6 size-3 rounded-full bg-primary/40" />
      <span className="absolute start-5 bottom-8 size-2 rounded-full bg-primary/30" />
    </div>
  );
}

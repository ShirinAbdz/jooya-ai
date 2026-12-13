import Image from "next/image";
import { cn } from "@/lib/utils";

/** Friendly illustration used on AI / onboarding screens. */
export function Mascot({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative mx-auto flex size-44 items-center justify-center",
        className,
      )}
    >
      <div className="absolute inset-4 rounded-full bg-brand-gradient opacity-25 blur-2xl" />
      <Image
        src="/robot.png"
        alt=""
        width={220}
        height={213}
        className="animate-float relative h-auto w-full drop-shadow-xl"
      />
    </div>
  );
}

import Image from "next/image";
import { Brand } from "@/components/shared/Brand";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  wide,
  flipIllustration = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
  flipIllustration?: boolean;
}) {
  return (
    <main className="bg-brand-soft flex flex-1 items-center justify-center px-4 py-14">
      <div className="flex w-full max-w-5xl items-center justify-center gap-12">
        {/* Illustration: only on large screens */}
        <div className="fade-up relative hidden flex-1 lg:block">
          <div className="absolute inset-10 rounded-full bg-brand-gradient opacity-20 blur-3xl" />
          <Image
            src="/girl.png"
            alt=""
            width={720}
            height={480}
            priority
            sizes="(min-width: 1024px) 480px, 0px"
            className={`animate-float-slow relative h-auto w-full drop-shadow-xl ${
              flipIllustration ? "image-flip-ltr" : ""
            }`}
          />
        </div>

        <div
          className={`fade-up w-full space-y-6 rounded-3xl border bg-card/90 p-6 shadow-xl shadow-primary/10 backdrop-blur sm:p-9 ${
            wide ? "max-w-lg" : "max-w-md"
          }`}
          style={{ animationDelay: "100ms" }}
        >
          <div className="space-y-3 text-center">
            <Brand className="justify-center" />
            <h1 className="text-2xl font-bold">{title}</h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {children}
          {footer && (
            <p className="text-center text-sm text-muted-foreground">
              {footer}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

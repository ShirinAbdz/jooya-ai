import { Brand } from "@/components/shared/Brand";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  wide,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="bg-brand-soft flex flex-1 items-center justify-center px-4 py-14">
      <div
        className={`w-full space-y-6 rounded-3xl border bg-card p-6 shadow-xl shadow-primary/5 sm:p-9 ${
          wide ? "max-w-lg" : "max-w-md"
        }`}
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
          <p className="text-center text-sm text-muted-foreground">{footer}</p>
        )}
      </div>
    </main>
  );
}

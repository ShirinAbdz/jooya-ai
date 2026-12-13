import { Check, Send } from "lucide-react";

export type PreviewKind = "score" | "document" | "list" | "chat";

const bar = "block h-2.5 rounded-full bg-muted-foreground/20";

/** Drawn placeholders. Replace with real screenshots of the app when ready. */
export function PhonePreview({ kind, title }: { kind: PreviewKind; title: string }) {
  return (
    <div
      aria-hidden
      className="fade-up mx-auto flex h-[30rem] w-60 flex-col gap-4 rounded-[2.5rem] border-4 border-foreground/15 bg-background p-4 shadow-2xl shadow-primary/20"
    >
      <span className="mx-auto h-5 w-20 rounded-full bg-foreground/15" />
      <p className="text-center text-sm font-bold">{title}</p>

      {kind === "score" && (
        <>
          <div className="mx-auto flex size-32 items-center justify-center rounded-full bg-[conic-gradient(var(--tone)_78%,var(--muted)_0)]">
            <span className="flex size-24 items-center justify-center rounded-full bg-background text-2xl font-bold">
              78%
            </span>
          </div>
          {["w-full", "w-4/5", "w-3/5"].map((w) => (
            <div key={w} className="rounded-xl border bg-card p-3">
              <span className={`${bar} ${w}`} />
            </div>
          ))}
        </>
      )}

      {kind === "document" && (
        <div className="flex-1 space-y-3 rounded-2xl border bg-card p-4">
          <span className="block h-4 w-2/3 rounded-full bg-(--tone)" />
          {["w-full", "w-5/6", "w-full", "w-2/3", "w-full", "w-4/5", "w-1/2"].map(
            (w, i) => (
              <span key={i} className={`${bar} ${w}`} />
            ),
          )}
        </div>
      )}

      {kind === "list" &&
        [92, 85, 74, 68].map((score) => (
          <div key={score} className="flex items-center gap-3 rounded-2xl border bg-card p-3">
            <span className="size-9 shrink-0 rounded-full bg-(--tone) opacity-70" />
            <span className="flex-1 space-y-2">
              <span className={`${bar} w-full`} />
              <span className={`${bar} w-1/2`} />
            </span>
            <span className="text-xs font-bold">{score}%</span>
          </div>
        ))}

      {kind === "chat" && (
        <>
          <div className="w-4/5 space-y-2 rounded-2xl border bg-card p-3">
            <span className={`${bar} w-full`} />
            <span className={`${bar} w-2/3`} />
          </div>
          <div className="ms-auto w-4/5 space-y-2 rounded-2xl bg-(--tone) p-3">
            <span className="block h-2.5 rounded-full bg-white/60" />
            <span className="block h-2.5 w-1/2 rounded-full bg-white/60" />
          </div>
          <div className="flex w-3/4 items-center gap-2 rounded-2xl border bg-card p-3">
            <Check className="size-4 text-(--tone)" />
            <span className={`${bar} flex-1`} />
          </div>
          <div className="mt-auto flex items-center gap-2 rounded-full border bg-card p-2">
            <span className={`${bar} flex-1`} />
            <Send className="size-5 text-(--tone) rtl:-scale-x-100" />
          </div>
        </>
      )}
    </div>
  );
}

export function SectionHeading({ pill, title }: { pill: string; title: string }) {
  return (
    <div className="mb-12 flex flex-col items-center gap-5 text-center">
      <span className="rounded-full border border-primary/30 bg-card px-5 py-2 text-sm font-semibold text-primary shadow-lg shadow-primary/15">
        {pill}
      </span>
      <h2 className="text-2xl font-bold leading-relaxed sm:text-4xl">{title}</h2>
    </div>
  );
}

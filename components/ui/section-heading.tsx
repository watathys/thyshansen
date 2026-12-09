export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? (
        <p className="text-eyebrow mb-3 text-xs font-bold text-accent sm:text-sm">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] tracking-[-0.025em] text-foreground">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-lg leading-[1.5] text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}

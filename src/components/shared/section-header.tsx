import { cn } from "@/utils/cn";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 border-b border-border pb-10 lg:grid-cols-12 lg:items-end",
        className,
      )}
    >
      <div className="lg:col-span-3">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          {eyebrow}
        </span>
      </div>
      <div className="lg:col-span-6">
        <h2 className="text-3xl font-medium tracking-tight text-ink sm:text-5xl">
          {title}
        </h2>
      </div>
      {description && (
        <div className="lg:col-span-3">
          <p className="text-sm leading-relaxed text-ink-secondary">
            {description}
          </p>
        </div>
      )}
    </div>
  );
}
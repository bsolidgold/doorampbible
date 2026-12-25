import { ReactNode } from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  /** A link or control that sits at the far end of the heading. */
  action?: ReactNode;
}

export function SectionHeader({ title, subtitle, badge, action }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-3xl sm:text-4xl leading-none text-ndl-text">{title}</h2>
          {badge}
        </div>
        {subtitle && <p className="mt-2 max-w-2xl text-ndl-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

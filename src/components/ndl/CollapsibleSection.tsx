"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

/** A section that folds away, for the parts of a page most visits do not need. */
export function CollapsibleSection({
  title,
  subtitle,
  children,
  defaultOpen = false,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panel = useId();

  return (
    <section className="border-y border-ndl-surface">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panel}
          className="group flex w-full items-center justify-between gap-4 py-5 text-left"
        >
          <span>
            <span className="block font-display text-3xl leading-none group-hover:text-ndl-accent">
              {title}
            </span>
            {subtitle && <span className="mt-2 block text-ndl-muted">{subtitle}</span>}
          </span>
          <ChevronDown
            size={26}
            aria-hidden="true"
            className={`flex-shrink-0 text-ndl-muted transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h2>
      {open && (
        <div id={panel} className="pb-8 pt-2">
          {children}
        </div>
      )}
    </section>
  );
}

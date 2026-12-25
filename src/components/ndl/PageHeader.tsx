import { ReactNode } from "react";
import { DomeLines } from "@/components/ndl/DomeLines";

interface PageHeaderProps {
  title: string;
  intro?: ReactNode;
  /** Buttons, or the page's own navigation, under the intro. */
  children?: ReactNode;
}

/** The navy band every page opens on, with the dome rising out of its floor. */
export function PageHeader({ title, intro, children }: PageHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-navy text-white">
      <DomeLines className="pointer-events-none absolute -bottom-6 -right-20 w-[22rem] max-w-none text-white/12 sm:-right-6 sm:w-[30rem] lg:right-[4%] lg:text-white/25" />
      <div className="shell relative py-10 sm:py-14">
        <h1 className="font-display max-w-3xl text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
          {title}
        </h1>
        {intro && <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/80">{intro}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}

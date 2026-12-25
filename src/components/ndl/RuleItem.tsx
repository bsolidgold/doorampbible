import { ReactNode } from "react";

interface RuleItemProps {
  title: string;
  body: string;
  badge?: ReactNode;
}

export function RuleItem({ title, body, badge }: RuleItemProps) {
  return (
    <div className="rounded bg-snow p-5 sm:p-6">
      <h3 className="font-display text-2xl leading-[1.05]">{title}</h3>
      {badge}
      <p className="mt-3 leading-relaxed text-ndl-muted">{body}</p>
    </div>
  );
}

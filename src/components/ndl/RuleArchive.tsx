import { ruleChangelog } from "@/data/ruleChangelog";

export function RuleArchive() {
  return (
    <ol className="border-t-2 border-navy">
      {ruleChangelog.map((entry) => (
        <li
          key={`${entry.date}-${entry.title}`}
          className="grid gap-x-8 gap-y-1 border-b border-ndl-surface py-6 md:grid-cols-[11rem_minmax(0,1fr)]"
        >
          <p className="font-medium text-ndl-muted md:pt-1">{entry.date}</p>
          <div>
            <h3 className="font-display text-2xl leading-[1.08]">{entry.title}</h3>
            <p className="mt-2 max-w-3xl leading-relaxed text-ndl-muted">{entry.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

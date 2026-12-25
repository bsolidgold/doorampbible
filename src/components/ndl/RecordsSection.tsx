import { SectionHeader } from "@/components/ndl/SectionHeader";
import { singleGameRecords } from "@/lib/stats";

/**
 * Records from before the box scores were kept. A box score on the site only
 * takes the record once it reaches or passes the figure here.
 */
const kept = [
  { category: "Points", label: "Points", value: 30, holder: "Adam Swartzfager" },
  { category: "Assists", label: "Assists", value: 2, holder: "Jack Baker" },
  { category: "Rebounds", label: "Rebounds", value: 6, holder: "Adam Swartzfager" },
  { category: "Blocks and steals", label: "Blocks / steals", value: 8, holder: "Adam Swartzfager" },
];

export function RecordsSection() {
  const logged = singleGameRecords();
  const records = kept.map(({ category, label, value, holder }) => {
    const box = logged.find((record) => record.label === label);
    if (!box || box.value < value) return { category, value, holders: [holder] };
    const names = [...new Set(box.holders.map((h) => h.playerName))];
    return { category, value: box.value, holders: names };
  });

  return (
    <section id="records">
      <SectionHeader
        title="Records"
        subtitle="All-time single-game records in NDL history."
      />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 border-t-2 border-navy pt-6 lg:grid-cols-4">
        {records.map(({ category, value, holders }) => (
          <div key={category}>
            <dt className="font-semibold text-ndl-muted">{category}</dt>
            <dd>
              <span className="block font-display text-8xl leading-[0.95] tabular-nums text-ndl-accent sm:text-9xl">
                {value}
              </span>
              {holders.map((name) => (
                <span key={name} className="block font-semibold">
                  {name}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

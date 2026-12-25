import { RuleNode } from "@/data/rules";

function toAlpha(n: number): string {
  // 0 -> a, 1 -> b, ... 25 -> z, 26 -> aa, ...
  let s = "";
  n += 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(97 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function toRoman(n: number): string {
  // 0-indexed -> lowercase roman numeral, 1-based
  const values: [number, string][] = [
    [1000, "m"], [900, "cm"], [500, "d"], [400, "cd"],
    [100, "c"], [90, "xc"], [50, "l"], [40, "xl"],
    [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"],
  ];
  let num = n + 1;
  let result = "";
  for (const [value, symbol] of values) {
    while (num >= value) {
      result += symbol;
      num -= value;
    }
  }
  return result;
}

function marker(index: number, depth: number): string {
  if (depth === 0) return `${toAlpha(index)})`;
  if (depth === 1) return `${toRoman(index)})`;
  return `${index + 1})`;
}

function Highlighted({ text, query }: { text: string; query?: string }) {
  if (!query || !query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-sm bg-[#ffe27a] px-0.5 text-ndl-text">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function RuleTree({
  items,
  depth = 0,
  query,
}: {
  items: RuleNode[];
  depth?: number;
  query?: string;
}) {
  return (
    <ol className={depth === 0 ? "space-y-3" : "mt-2 space-y-2 border-l-2 border-ndl-surface pl-3 sm:pl-4"}>
      {items.map((item, i) => (
        <li key={i} className="flex leading-relaxed text-ndl-muted">
          <span className={`w-7 shrink-0 font-semibold tabular-nums ${depth === 0 ? "text-ndl-accent" : "text-ndl-muted"}`}>
            {marker(i, depth)}
          </span>
          <span className="min-w-0 flex-1">
            <span className={depth === 0 ? "text-ndl-text" : ""}>
              <Highlighted text={item.text} query={query} />
            </span>
            {item.children && item.children.length > 0 && (
              <RuleTree items={item.children} depth={depth + 1} query={query} />
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

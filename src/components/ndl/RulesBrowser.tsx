"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { CollapsibleSection } from "@/components/ndl/CollapsibleSection";
import { RuleTree } from "@/components/ndl/RuleTree";
import { RuleSection, RuleSubsection, RuleNode, currentRules, ruleHistory } from "@/data/rules";

function filterNodes(nodes: RuleNode[], q: string): RuleNode[] {
  const result: RuleNode[] = [];
  for (const node of nodes) {
    const selfMatch = node.text.toLowerCase().includes(q);
    const filteredChildren = node.children ? filterNodes(node.children, q) : [];
    if (selfMatch || filteredChildren.length > 0) {
      result.push({
        text: node.text,
        children: filteredChildren.length > 0 ? filteredChildren : undefined,
      });
    }
  }
  return result;
}

function filterSubsection(sub: RuleSubsection, q: string): RuleSubsection | null {
  const introMatch = sub.intro?.toLowerCase().includes(q) ?? false;
  const filteredItems = filterNodes(sub.items, q);
  if (!introMatch && filteredItems.length === 0) return null;
  return { ...sub, items: filteredItems };
}

function filterSection(section: RuleSection, q: string): RuleSection | null {
  const introMatch = section.intro?.toLowerCase().includes(q) ?? false;
  const filteredSubs = section.subsections
    .map((sub) => filterSubsection(sub, q))
    .filter((s): s is RuleSubsection => s !== null);
  if (!introMatch && filteredSubs.length === 0) return null;
  return { ...section, subsections: filteredSubs };
}

function countMatches(sections: RuleSection[]): number {
  let count = 0;
  function walk(nodes: RuleNode[]) {
    for (const node of nodes) {
      count += 1;
      if (node.children) walk(node.children);
    }
  }
  for (const section of sections) {
    for (const sub of section.subsections) {
      if (sub.intro) count += 1;
      walk(sub.items);
    }
  }
  return count;
}

/** "Section 4 — Scoring" reads better as a number and a name. */
function splitTitle(title: string): { number?: string; name: string } {
  const match = title.match(/^Section (\d+)\s*[—–-]\s*(.+)$/);
  return match ? { number: match[1], name: match[2] } : { name: title };
}

function RuleSectionBlock({ section, query }: { section: RuleSection; query?: string }) {
  const { number, name } = splitTitle(section.title);
  return (
    <section id={section.id} className=" border-t-2 border-navy pt-6">
      <h3 className="flex items-start gap-4 font-display text-3xl leading-[1.02] sm:text-4xl">
        {number && (
          <span className="tabular-nums text-ndl-accent">
            <span className="sr-only">Section </span>
            {number}
          </span>
        )}
        {name}
      </h3>
      {section.intro && <p className="mt-4 max-w-3xl text-lg leading-relaxed">{section.intro}</p>}
      <div className="mt-6 space-y-8">
        {section.subsections.map((sub) => (
          <div key={sub.id} className="max-w-3xl">
            {sub.heading && <h4 className="mb-3 text-lg font-bold">{sub.heading}</h4>}
            {sub.intro && <p className="mb-3 leading-relaxed text-ndl-muted">{sub.intro}</p>}
            {sub.items.length > 0 && <RuleTree items={sub.items} query={query} />}
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionLinks({ onPick }: { onPick?: () => void }) {
  return (
    <ul>
      {currentRules.map((section) => {
        const { number, name } = splitTitle(section.title);
        return (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={onPick}
              className="group grid grid-cols-[1.75rem_minmax(0,1fr)] rounded py-2 leading-snug hover:text-ndl-accent"
            >
              <span className="font-bold tabular-nums text-ndl-accent">{number}</span>
              <span className="font-medium underline-offset-4 group-hover:underline">{name}</span>
            </a>
          </li>
        );
      })}
      <li>
        <a
          href="#coming-into-2026"
          onClick={onPick}
          className="block rounded py-2 pl-7 font-medium leading-snug underline-offset-4 hover:text-ndl-accent hover:underline"
        >
          Coming into 2026
        </a>
      </li>
      <li>
        <a
          href="#rule-archive"
          onClick={onPick}
          className="block rounded py-2 pl-7 font-medium leading-snug underline-offset-4 hover:text-ndl-accent hover:underline"
        >
          Rule archive
        </a>
      </li>
    </ul>
  );
}

export function RulesBrowser() {
  const [query, setQuery] = useState("");
  const [contentsOpen, setContentsOpen] = useState(false);
  const isSearching = query.trim().length > 0;
  const q = query.trim().toLowerCase();

  const filteredCurrent = useMemo(() => {
    if (!isSearching) return [];
    return currentRules
      .map((section) => filterSection(section, q))
      .filter((s): s is RuleSection => s !== null);
  }, [isSearching, q]);

  const filteredHistory = useMemo(() => {
    if (!isSearching) return [];
    return ruleHistory
      .map((section) => filterSection(section, q))
      .filter((s): s is RuleSection => s !== null);
  }, [isSearching, q]);

  const totalMatches = countMatches(filteredCurrent) + countMatches(filteredHistory);

  return (
    <div className="grid gap-x-12 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:self-start lg:overflow-y-auto lg:pb-4 lg:pr-2">
        <div className="relative">
          <label htmlFor="rule-search" className="sr-only">
            Search the rules
          </label>
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ndl-muted"
          />
          <input
            id="rule-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the rules"
            className="h-12 w-full rounded border border-input bg-white pl-10 pr-11 text-base placeholder:text-ndl-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-0 top-0 flex h-12 w-11 items-center justify-center text-ndl-muted hover:text-ndl-text"
            >
              <X size={18} />
            </button>
          )}
        </div>
        <p className="mt-2 text-sm text-ndl-muted">
          Try “goaltending”, “forwarding line” or “BDT”.
        </p>

        {!isSearching && (
          <>
            <nav aria-label="Rulebook sections" className="mt-5 hidden lg:block">
              <SectionLinks />
            </nav>
            <div className="mt-4 rounded bg-snow lg:hidden">
              <button
                type="button"
                aria-expanded={contentsOpen}
                aria-controls="rule-contents"
                onClick={() => setContentsOpen((open) => !open)}
                className="flex h-12 w-full items-center justify-between px-4 font-semibold"
              >
                Jump to a section
                <span aria-hidden="true" className="text-xl">{contentsOpen ? "−" : "+"}</span>
              </button>
              {contentsOpen && (
                <nav id="rule-contents" aria-label="Rulebook sections" className="px-4 pb-4">
                  <SectionLinks onPick={() => setContentsOpen(false)} />
                </nav>
              )}
            </div>
          </>
        )}
      </div>

      <div className="mt-10 lg:mt-0">
        {isSearching ? (
          <>
            <p aria-live="polite" className="mb-8 text-lg font-semibold">
              {totalMatches === 0
                ? "No rules matched your search."
                : `${totalMatches} matching rule${totalMatches === 1 ? "" : "s"}`}
            </p>
            <div className="space-y-12">
              {filteredCurrent.map((section) => (
                <RuleSectionBlock key={section.id} section={section} query={query} />
              ))}
            </div>
            {filteredHistory.length > 0 && (
              <div className="mt-14">
                <h2 className="mb-6 font-display text-4xl leading-none text-ndl-muted">
                  From the old rules
                </h2>
                <div className="space-y-12">
                  {filteredHistory.map((section) => (
                    <RuleSectionBlock key={section.id} section={section} query={query} />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="sr-only">Current rules</h2>
            <div className="space-y-14">
              {currentRules.map((section) => (
                <RuleSectionBlock key={section.id} section={section} />
              ))}
            </div>
            <div className="mt-16">
              <CollapsibleSection
                title="Rule history"
                subtitle="An earlier, simpler version of the ruleset, preserved for reference."
              >
                <div className="space-y-12">
                  {ruleHistory.map((section) => (
                    <RuleSectionBlock key={section.id} section={section} />
                  ))}
                </div>
              </CollapsibleSection>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

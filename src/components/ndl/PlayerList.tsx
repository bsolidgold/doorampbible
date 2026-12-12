"use client";

import { useState } from "react";
import { Player, PlayerStats, blankStats, teamOrder } from "@/data/players";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlayerCard } from "./PlayerCard";
import { PlayerProfileModal } from "./PlayerProfileModal";

export type TabKey = "totals" | "averages" | "alltime" | "playoffs";

const tabLabels: Record<TabKey, string> = {
  averages: "Game Averages",
  totals: "Season Totals",
  alltime: "All-Time Totals",
  playoffs: "Playoffs",
};

function getStats(player: Player, tab: TabKey): PlayerStats {
  if (tab === "alltime") return player.allTimeTotals;
  if (tab === "playoffs") return player.playoffTotals ?? blankStats;
  return player.seasonTotals;
}

export function getGamesPlayed(player: Player, tab: TabKey): number {
  if (tab === "alltime") return player.allTimeGamesPlayed;
  if (tab === "playoffs") return player.playoffGamesPlayed ?? 0;
  return player.seasonGamesPlayed;
}

/** Postseason totals are kept separate from the regular season. */
function hasPlayed(player: Player, tab: TabKey): boolean {
  return tab !== "playoffs" || (player.playoffGamesPlayed ?? 0) > 0;
}

/** Grouping key for players on no team — they are applying for the draft. */
const UNASSIGNED = "2027 Draft Applicants";

/** Group players by team, captains first, following teamOrder. */
function groupByTeam(players: Player[]): { team: string; players: Player[] }[] {
  const groups = new Map<string, Player[]>();
  for (const player of players) {
    const key = player.team ?? UNASSIGNED;
    const list = groups.get(key) ?? [];
    list.push(player);
    groups.set(key, list);
  }

  const orderedKeys = [
    ...teamOrder.filter((t) => groups.has(t)),
    ...[...groups.keys()].filter((k) => !teamOrder.includes(k)),
  ];

  return orderedKeys.map((team) => ({
    team,
    players: groups
      .get(team)!
      .slice()
      .sort((a, b) => Number(b.isCaptain ?? false) - Number(a.isCaptain ?? false)),
  }));
}

interface PlayerListProps {
  players: Player[];
}

export function PlayerList({ players }: PlayerListProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("averages");
  const [search, setSearch] = useState("");
  const [playoffView, setPlayoffView] = useState<"totals" | "averages">("totals");
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const filtered = players.filter(
    (p) => hasPlayed(p, activeTab) && p.name.toLowerCase().includes(search.toLowerCase())
  );

  const groups = groupByTeam(filtered);

  return (
    <div className="space-y-4">
      <div className="sticky top-16 z-40 bg-ndl-bg py-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabKey)}>
          <TabsList className="bg-ndl-secondary border border-ndl-surface">
            {(Object.keys(tabLabels) as TabKey[]).map((key) => (
              <TabsTrigger
                key={key}
                value={key}
                className="text-xs font-heading font-semibold uppercase tracking-wider data-[state=active]:bg-ndl-accent data-[state=active]:text-white"
              >
                {tabLabels[key]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Input
          placeholder="Search players..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs bg-ndl-secondary border-ndl-surface text-ndl-text placeholder:text-ndl-muted focus-visible:ring-ndl-accent"
        />
      </div>

      {activeTab === "playoffs" && (
        <div className="flex items-center gap-2 -mt-1">
          <span className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted">
            Show
          </span>
          {(["totals", "averages"] as const).map((view) => (
            <button
              key={view}
              type="button"
              onClick={() => setPlayoffView(view)}
              aria-pressed={playoffView === view}
              className={`text-[11px] font-heading font-semibold uppercase tracking-wider px-3 py-1 rounded border transition-colors ${
                playoffView === view
                  ? "bg-ndl-accent border-ndl-accent text-white"
                  : "bg-ndl-secondary border-ndl-surface text-ndl-muted hover:text-ndl-text"
              }`}
            >
              {view === "totals" ? "Totals" : "Averages"}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-ndl-muted text-sm py-6 text-center">
          {activeTab === "playoffs" ? "No playoff games played yet." : "No players found."}
        </p>
      ) : (
        <div className="space-y-8">
          {groups
            .filter((g) => g.team !== UNASSIGNED)
            .map((group) => (
              <div key={group.team} className="space-y-3">
                <h3 className="font-heading font-bold text-lg uppercase tracking-widest text-ndl-text border-b border-ndl-surface pb-2">
                  {group.team}
                </h3>
                <div className="space-y-3">
                  {group.players.map((player) => (
                    <PlayerCard
                      key={player.id}
                      player={player}
                      activeStats={getStats(player, activeTab)}
                      gamesPlayed={getGamesPlayed(player, activeTab)}
                      showAverages={activeTab === "averages" || (activeTab === "playoffs" && playoffView === "averages")}
                      onPhotoClick={() => setSelectedPlayer(player)}
                    />
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      <div className="space-y-3 pt-4">
        <h3 className="font-heading font-bold text-lg uppercase tracking-widest text-ndl-accent border-b-2 border-ndl-accent pb-2">
          2027 Draft Applicants
        </h3>
        {(() => {
          const fa = groups.find((g) => g.team === UNASSIGNED);
          return fa && fa.players.length > 0 ? (
            <div className="space-y-3">
              <p className="text-ndl-muted text-sm leading-relaxed">
                Draft applicants are players who have put their hand up to be drafted. The players listed
                here are aiming for the 2027 draft, though they can join sooner if the league agrees to let
                them in early. To apply, talk to a dooramper and have one of the captains notified so they
                can add you to the list.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {fa.players.map((player) => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    activeStats={getStats(player, activeTab)}
                    gamesPlayed={getGamesPlayed(player, activeTab)}
                    showAverages={activeTab === "averages" || (activeTab === "playoffs" && playoffView === "averages")}
                    onPhotoClick={() => setSelectedPlayer(player)}
                    hideStatus
                    hideEmptyStats
                  />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-ndl-muted text-sm py-4 italic">No draft applicants at this time.</p>
          );
        })()}
      </div>

      <PlayerProfileModal
        player={selectedPlayer}
        open={!!selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
      />
    </div>
  );
}

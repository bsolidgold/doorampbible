import { winterdomes, type Winterdome } from "@/data/winterdomes";
import { players } from "@/data/players";
import { BracketView } from "@/components/ndl/BracketView";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";
import { TeamLogo } from "@/components/ndl/TeamLogo";
import { getTeam } from "@/data/teams";

function Roster({ team }: { team: Winterdome["teams"][number] }) {
  return (
    <div>
      <h4 className="border-b border-navy/25 pb-2 font-display text-xl leading-none">{team.name}</h4>
      <ul className={`mt-3 grid gap-x-6 gap-y-2 ${team.players.length > 6 ? "sm:grid-cols-2" : ""}`}>
        {team.players.map((player) => {
          const record = players.find((p) => p.id === player.playerId);
          return (
            <li key={player.name} className="flex items-center gap-2.5">
              <PlayerPhoto
                player={record}
                name={player.name}
                sizes="36px"
                className="h-9 w-9 rounded-full text-base"
              />
              <span className={player.dnp ? "text-ndl-muted" : "font-medium"}>
                {player.name}
                {player.dnp && " (did not play)"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Tournament({ dome }: { dome: Winterdome }) {
  return (
    <article className="border-t-2 border-navy pt-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <h3 className="font-display text-6xl leading-none tabular-nums sm:text-8xl">{dome.year}</h3>
        {dome.champion && (
          <div className="flex items-center gap-3">
            {getTeam(dome.champion) && <TeamLogo name={dome.champion} size={88} />}
            <p>
              <span className="block text-ndl-muted">Champion</span>
              <span className="block font-display text-3xl leading-none">{dome.champion}</span>
            </p>
          </div>
        )}
      </div>

      {dome.teams.length === 0 ? (
        <p className="mt-6 text-ndl-muted">Details coming soon.</p>
      ) : (
        <>
          {dome.notes && <p className="mt-5 max-w-2xl text-lg leading-relaxed">{dome.notes}</p>}

          {dome.bracket && (
            <div className="mt-6 w-fit max-w-full rounded bg-white p-4 sm:px-8 sm:py-6">
              <BracketView bracket={dome.bracket} champion={dome.champion} />
            </div>
          )}

          <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[1.1fr_1fr]">
            {dome.matchups && dome.matchups.length > 0 && (
              <div>
                <h4 className="font-semibold text-ndl-muted">Results</h4>
                <ul className="mt-2">
                  {dome.matchups.map((match, i) => (
                    <li key={i} className="border-t border-navy/20 py-3">
                      <span className="block text-sm text-ndl-muted">{match.round}</span>
                      <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <span>
                          <span className={match.winner === match.teamA ? "font-bold" : ""}>
                            {match.teamA}
                          </span>
                          <span className="text-ndl-muted"> v </span>
                          <span className={match.winner === match.teamB ? "font-bold" : ""}>
                            {match.teamB}
                          </span>
                        </span>
                        <span className="font-display text-xl tabular-nums">
                          {match.score ?? (match.winner ? `${match.winner} won` : "")}
                        </span>
                      </span>
                      {match.notes && (
                        <span className="mt-1 block text-[0.9375rem] text-ndl-muted">{match.notes}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div
              className={`grid content-start gap-x-8 gap-y-8 ${
                dome.teams.length > 1 ? "sm:grid-cols-2" : ""
              }`}
            >
              {dome.teams.map((team) => (
                <Roster key={team.name} team={team} />
              ))}
            </div>
          </div>
        </>
      )}
    </article>
  );
}

export function WinterdomeSections() {
  return (
    <div className="space-y-16">
      {[...winterdomes]
        .sort((a, b) => b.year - a.year)
        .map((dome) => (
          <Tournament key={dome.year} dome={dome} />
        ))}
    </div>
  );
}

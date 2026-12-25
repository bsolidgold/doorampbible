import { standings } from "@/data/standings";

export interface TeamBrand {
  name: string;
  slug: string;
  logo: string;
  /** The team's colour, dark enough to carry white text. */
  color: string;
  /** How the team turns up in a headline. */
  match: RegExp;
}

const brands: Omit<TeamBrand, "logo">[] = [
  { name: "Murray Mice", slug: "murray-mice", color: "#b9480c", match: /\bmice\b/i },
  { name: "River Kings", slug: "river-kings", color: "#1c5a3b", match: /\briver kings?\b/i },
  { name: "Trampoline Titans", slug: "trampoline-titans", color: "#23448f", match: /\btitans?\b/i },
  { name: "Freaky Fredholers", slug: "freaky-fredholers", color: "#4d6f14", match: /\bfredholers?\b/i },
  { name: "BDT's", slug: "bdts", color: "#1259b8", match: /\bbdt['’]?s?\b/i },
];

export const teams: TeamBrand[] = brands.map((brand) => ({
  ...brand,
  logo: standings.find((team) => team.name === brand.name)?.logo ?? "/logos/dooSilhouette.png",
}));

export function getTeam(name: string | undefined | null): TeamBrand | undefined {
  return teams.find((team) => team.name === name);
}

/** Up to two teams a piece of text is about, in the order it names them. */
export function teamsIn(text: string): TeamBrand[] {
  return teams
    .map((team) => ({ team, at: text.search(team.match) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, 2)
    .map(({ team }) => team);
}

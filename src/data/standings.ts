export interface Team {
  name: string;
  wins: number;
  losses: number;
  logo?: string;
}

export const standings: Team[] = [
  { name: "Murray Mice", wins: 9, losses: 1, logo: "/images/teams/murray-mice.webp" },
  { name: "River Kings", wins: 5, losses: 6, logo: "/images/teams/river-kings.webp" },
  { name: "Trampoline Titans", wins: 1, losses: 2, logo: "/images/teams/trampoline-titans.webp" },
  { name: "Freaky Fredholers", wins: 0, losses: 6, logo: "/images/teams/freaky-fredholers.webp" },
  { name: "BDT's", wins: 2, losses: 2, logo: "/images/teams/bdts.webp" },
];

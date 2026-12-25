import Image from "next/image";
import type { Player } from "@/data/players";
import { getTeam } from "@/data/teams";

const PLACEHOLDER = "/logos/dooSilhouette.png";

/** Where the face is, for photos a straight crop would miss. */
const FOCUS: Record<string, string> = {
  "dilan-acosta": "50% 66%",
  "lydia-wild": "50% 12%",
  "archer-rugh": "50% 45%",
};

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "");
}

/**
 * A player's picture, always the same shape. Anyone the league has no photo of
 * gets their initials on their team's colour.
 */
export function PlayerPhoto({
  player,
  name,
  sizes = "64px",
  className = "h-12 w-12 rounded-full text-lg",
  priority,
}: {
  player?: Player;
  /** Used when there is no player record to go with the name. */
  name?: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const label = player?.name ?? name ?? "";
  const hasPhoto = player && player.photo !== PLACEHOLDER;

  return (
    <span
      className={`relative flex flex-shrink-0 items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: getTeam(player?.team)?.color ?? "#4b5875" }}
    >
      {hasPhoto ? (
        <Image
          src={player.photo}
          alt={label}
          fill
          sizes={sizes}
          priority={priority}
          style={{ objectPosition: FOCUS[player.id] ?? "50% 25%" }}
          className="object-cover"
        />
      ) : (
        <span role="img" aria-label={label} className="font-display leading-none text-white">
          {initials(label)}
        </span>
      )}
    </span>
  );
}

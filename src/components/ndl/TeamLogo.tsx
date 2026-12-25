import Image from "next/image";
import { getTeam } from "@/data/teams";

/** A team badge, or the league's own when the side is not a franchise. */
export function TeamLogo({
  name,
  size = 48,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={getTeam(name)?.logo ?? "/logos/dooSilhouette.png"}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`flex-shrink-0 object-contain ${className}`}
    />
  );
}

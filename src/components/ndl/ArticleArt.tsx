import Image from "next/image";
import type { NewsArticle } from "@/data/news";
import { getTeam, teamsIn } from "@/data/teams";
import { players } from "@/data/players";
import { DomeLines } from "@/components/ndl/DomeLines";

/** The one player a headline names, if the league has a photo of them. */
function starOf(title: string) {
  const named = players.filter(
    (player) => !player.hidden && title.toLowerCase().includes(player.name.toLowerCase()),
  );
  const [first] = named.sort(
    (a, b) =>
      title.toLowerCase().indexOf(a.name.toLowerCase()) -
      title.toLowerCase().indexOf(b.name.toLowerCase()),
  );
  return first && !first.photo.includes("dooSilhouette") ? first : undefined;
}

/**
 * The picture for a story. Stories without a photo get the badges of the teams
 * they are about on those teams' colours, so no headline runs bare.
 */
export function ArticleArt({
  article,
  sizes,
  priority,
  className = "",
}: {
  article: NewsArticle;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const frame = `relative overflow-hidden ${className}`;

  if (article.image) {
    return (
      <div className={`${frame} bg-ndl-surface`}>
        <Image
          src={article.image}
          alt={article.imageAlt ?? ""}
          fill
          sizes={sizes}
          priority={priority}
          style={article.imagePosition ? { objectPosition: article.imagePosition } : undefined}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const star = starOf(article.title);
  if (star) {
    const team = getTeam(star.team);
    return (
      <div className={`${frame} grid grid-cols-2`} style={{ backgroundColor: team?.color ?? "#0a1d4d" }}>
        <div className="relative overflow-hidden">
          <Image
            src={star.photo}
            alt={star.name}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover object-[50%_25%] transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <div className="relative overflow-hidden">
          <DomeLines className="absolute bottom-0 left-0 w-[130%] max-w-none text-white/15" />
          <div className="absolute inset-[11%]">
            <Image
              src={team?.logo ?? "/logos/dooSilhouette.png"}
              alt=""
              fill
              sizes={sizes}
              className="object-contain"
            />
          </div>
        </div>
      </div>
    );
  }

  const named = teamsIn(article.title);
  const sides = named.length > 0 ? named : teamsIn(article.excerpt);

  if (sides.length === 2) {
    return (
      <div className={`${frame} grid grid-cols-2`}>
        {sides.map((team) => (
          <div
            key={team.slug}
            className="relative flex items-center justify-center p-[8%]"
            style={{ backgroundColor: team.color }}
          >
            <div className="relative h-full w-full">
              <Image src={team.logo} alt="" fill sizes="320px" className="object-contain" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sides.length === 1) {
    const [team] = sides;
    return (
      <div
        className={`${frame} flex items-center justify-center`}
        style={{ backgroundColor: team.color }}
      >
        <DomeLines className="absolute inset-x-0 bottom-0 mx-auto w-[120%] max-w-none text-white/15" />
        <div className="absolute inset-[9%]">
          <Image src={team.logo} alt="" fill sizes="400px" className="object-contain" />
        </div>
      </div>
    );
  }

  return (
    <div className={`${frame} flex items-end justify-center bg-navy`}>
      <DomeLines className="absolute bottom-0 h-[86%] w-auto max-w-none text-ice/70" />
      <Image
        src="/logos/dooSilhouette.png"
        alt=""
        width={120}
        height={120}
        className="relative mb-[4%] h-[42%] w-auto"
      />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type { S1Card, S1Player } from "@/lib/games/series1";

/**
 * One Series 1 card, rendered from the gallery's own templates.
 *
 * The designs, the foil lighting and the drag-to-tilt all come from the
 * original card gallery rather than being rebuilt here, so a card on the site
 * is the same card as in the gallery. The templates and the engine are
 * fetched once and shared.
 */

interface CardEngine {
  initStage: (stage: Element) => void;
  varyFoil: (stage: Element, key: string) => void;
  cardHtml: (tplId: string, player: S1Player) => string;
  uniquify: (html: string) => string;
}

declare global {
  interface Window {
    NDLCards?: CardEngine;
  }
}

let ready: Promise<CardEngine> | null = null;

/** Load the templates, stylesheet and engine once per page. */
export function loadCardEngine(): Promise<CardEngine> {
  if (ready) return ready;

  ready = (async () => {
    if (!document.getElementById("ndl-card-css")) {
      const link = document.createElement("link");
      link.id = "ndl-card-css";
      link.rel = "stylesheet";
      link.href = "/cards/cards.css";
      document.head.appendChild(link);
    }

    if (!document.getElementById("ndl-card-templates")) {
      const html = await fetch("/cards/templates.html").then((r) => r.text());
      const holder = document.createElement("div");
      holder.id = "ndl-card-templates";
      holder.hidden = true;
      holder.innerHTML = html;
      document.body.appendChild(holder);
    }

    if (!window.NDLCards) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "/cards/engine.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("card engine failed to load"));
        document.head.appendChild(script);
      });
    }

    // The team badge pass watches for new cards and adds the logos itself.
    if (!document.getElementById("ndl-team-logos")) {
      const script = document.createElement("script");
      script.id = "ndl-team-logos";
      script.src = "/cards/teamlogos.js";
      document.body.appendChild(script);
    }

    if (!window.NDLCards) throw new Error("card engine missing");
    return window.NDLCards;
  })();

  return ready;
}

interface Props {
  card: S1Card;
  player?: S1Player;
  /** Shrinks the 360×504 card to fit its column. */
  scale?: number;
}

export function Series1Card({ card, player, scale = 1 }: Props) {
  /** The outer box is the scaled footprint; the inner one holds the card. */
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    loadCardEngine()
      .then((engine) => {
        if (cancelled || !host.current) return;

        let html: string;
        if (card.variant === "special") {
          const tpl = document.getElementById(`sp-${card.special ?? 0}`) as HTMLTemplateElement | null;
          if (!tpl) return;
          html = engine.uniquify(tpl.innerHTML);
        } else {
          if (!player) return;
          html = engine.cardHtml(`tpl-${card.variant}`, player);
        }

        html = card.serial
          ? html.replace("{{serial}}", card.serial)
          : html.replace(/\{\{serial\}\}/g, "");

        host.current.innerHTML = html;
        const stage = host.current.querySelector(".stage");
        if (!stage) return;

        engine.varyFoil(stage, `${player?.name ?? card.special}|${card.variant}|${card.serial ?? ""}`);
        engine.initStage(stage);

        // Series 1 keeps the parallel pattern fully over the photo.
        stage.querySelectorAll<HTMLElement>(".ice.over").forEach((layer) => {
          const mask = layer.style.maskImage || layer.style.webkitMaskImage;
          if (!mask) return;
          const next = mask.replace(/transparent(\s+\d+%)/g, "rgba(0,0,0,1)$1");
          layer.style.maskImage = next;
          layer.style.webkitMaskImage = next;
        });
      })
      .catch(() => {
        if (host.current) {
          host.current.innerHTML =
            '<p style="color:#9aa3b5;font-size:12px">Card art could not load.</p>';
        }
      });

    return () => {
      cancelled = true;
    };
  }, [card, player]);

  return (
    <div
      className="ndl-card"
      style={{ width: 360 * scale, height: 504 * scale, flex: "none" }}
    >
      <div
        ref={host}
        style={{
          width: 360,
          height: 504,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      />
    </div>
  );
}

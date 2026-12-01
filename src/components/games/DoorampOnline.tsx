"use client";

import { useEffect, useRef, useState } from "react";
import { ONLINE_WIN_PAYOUT } from "@/lib/games/packs";
import { award } from "@/lib/games/wallet";
import { DooBalance } from "@/components/games/DooBalance";

type Mode = "cpu" | "local";

const WIDTH = 880;
const HEIGHT = 390;
const GROUND_Y = 340;

const GRAVITY = 0.62;
const MOVE_SPEED = 4.2;
const JUMP_FROM_GROUND = 10.5;
const JUMP_FROM_TRAMP = 16.5;
const TRAMP_BOUNCE = 13.5;
const PLAYER_R = 17;
const BALL_R = 9;
const WIN_SCORE = 11;


/** The trampoline: the only place you get real height. */
const TRAMP = { x: 90, y: GROUND_Y - 14, w: 330, h: 14 };

/** The climbing dome, with the towel-marked triangle on its face. */
const DOME = { cx: 742, cy: GROUND_Y, r: 136 };

/** Height of the dome shell above the ground at a given x. */
function domeHeightAt(x: number): number {
  const dx = x - DOME.cx;
  const inside = DOME.r * DOME.r - dx * dx;
  return inside <= 0 ? 0 : Math.sqrt(inside);
}

/**
 * The towel triangle sits on the dome's front face, so it is derived from the
 * shell rather than positioned by hand — otherwise it floats off the dome.
 */
const GOAL_X = DOME.cx - DOME.r * 0.66;
const GOAL = {
  x: GOAL_X,
  yTop: GROUND_Y - domeHeightAt(GOAL_X) + 8,
  yBottom: GROUND_Y - domeHeightAt(GOAL_X) + 74,
};

/** Players cannot walk into the dome. */
const MAX_PLAYER_X = DOME.cx - DOME.r - PLAYER_R + 6;

interface Fighter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  onFloor: boolean;
  hasBall: boolean;
  score: number;
  facing: number;
  color: string;
  name: string;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  free: boolean;
  /** Where the shot was taken from, for scoring it 1, 2 or 3. */
  shotFrom: number | null;
  /** Who released it, so the points go to the right player. */
  shooter: Fighter | null;
  live: boolean;
}

interface Flash {
  text: string;
  sub: string;
  ttl: number;
}

function makeFighter(x: number, color: string, name: string): Fighter {
  return {
    x,
    y: GROUND_Y - PLAYER_R,
    vx: 0,
    vy: 0,
    onFloor: true,
    hasBall: false,
    score: 0,
    facing: 1,
    color,
    name,
  };
}

export function DoorampOnline() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [round, setRound] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!mode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maybeCtx = canvas.getContext("2d");
    if (!maybeCtx) return;
    // Bound to its own const so the narrowing survives into draw() below.
    const ctx: CanvasRenderingContext2D = maybeCtx;

    const keys = new Set<string>();
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d"].includes(key)
      ) {
        event.preventDefault();
      }
      keys.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const one = makeFighter(170, "#DC2626", "You");
    const two = makeFighter(560, "#D4AF37", mode === "cpu" ? "CPU" : "Player 2");
    const ball: Ball = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      free: true,
      shotFrom: null,
      shooter: null,
      live: true,
    };
    let flash: Flash | null = null;
    let over = false;
    let shotCooldown = 0;
    // Stops a thrown ball being caught back by the thrower mid-air.
    let catchLock = 0;

    function giveBallTo(fighter: Fighter) {
      one.hasBall = false;
      two.hasBall = false;
      fighter.hasBall = true;
      ball.free = false;
      ball.shotFrom = null;
      ball.shooter = null;
      ball.vx = 0;
      ball.vy = 0;
      catchLock = 0;
    }

    function resetPossession(to: Fighter, text: string, sub: string) {
      flash = { text, sub, ttl: 95 };
      one.x = 170;
      two.x = 560;
      one.y = two.y = GROUND_Y - PLAYER_R;
      one.vx = one.vy = two.vx = two.vy = 0;
      giveBallTo(to);
      shotCooldown = 25;
    }

    giveBallTo(one);

    function onTramp(fighter: Fighter) {
      return (
        fighter.x > TRAMP.x - PLAYER_R &&
        fighter.x < TRAMP.x + TRAMP.w + PLAYER_R &&
        Math.abs(fighter.y + PLAYER_R - TRAMP.y) < 14
      );
    }

    function physics(fighter: Fighter, left: boolean, right: boolean, jump: boolean) {
      fighter.vx = left && !right ? -MOVE_SPEED : right && !left ? MOVE_SPEED : 0;
      if (fighter.vx !== 0) fighter.facing = Math.sign(fighter.vx);

      fighter.x = Math.max(PLAYER_R, Math.min(MAX_PLAYER_X, fighter.x + fighter.vx));
      fighter.vy += GRAVITY;
      fighter.y += fighter.vy;

      const overTramp =
        fighter.x > TRAMP.x - PLAYER_R && fighter.x < TRAMP.x + TRAMP.w + PLAYER_R;
      const floorY = overTramp ? TRAMP.y - PLAYER_R : GROUND_Y - PLAYER_R;

      if (fighter.y >= floorY) {
        fighter.y = floorY;
        // Landing on the tramp with downward speed throws you back up.
        if (overTramp && fighter.vy > 4) {
          fighter.vy = -Math.min(TRAMP_BOUNCE, fighter.vy * 0.86);
          fighter.onFloor = false;
        } else {
          fighter.vy = 0;
          fighter.onFloor = true;
        }
      } else {
        fighter.onFloor = false;
      }

      if (jump && fighter.onFloor) {
        fighter.vy = -(overTramp ? JUMP_FROM_TRAMP : JUMP_FROM_GROUND);
        fighter.onFloor = false;
      }
    }

    function shoot(fighter: Fighter) {
      if (!fighter.hasBall || shotCooldown > 0) return;
      fighter.hasBall = false;
      ball.free = true;
      ball.live = true;
      ball.shotFrom = fighter.x;
      ball.shooter = fighter;
      ball.x = fighter.x + fighter.facing * (PLAYER_R + 2);
      ball.y = fighter.y - 6;

      // Aim at the middle of the triangle, with a little loft.
      const targetX = GOAL.x;
      const targetY = (GOAL.yTop + GOAL.yBottom) / 2;
      const dx = targetX - ball.x;
      const dy = targetY - ball.y;
      const distance = Math.max(60, Math.abs(dx));
      const power = Math.min(17, 7 + distance / 46);
      ball.vx = (dx / distance) * power;
      ball.vy = dy / 26 - 4.2;
      catchLock = 16;
      shotCooldown = 16;
    }

    function pointsForShot(fromX: number) {
      const distance = GOAL.x - fromX;
      if (distance > 460) return 3;
      if (distance > 250) return 2;
      return 1;
    }

    function cpuTurn() {
      const holder = two.hasBall;
      let left = false;
      let right = false;
      let jump = false;

      if (holder) {
        // Drive toward the tramp, get height, then shoot.
        const wantX = TRAMP.x + TRAMP.w - 60;
        if (two.x < wantX - 12) right = true;
        else if (two.x > wantX + 12) left = true;
        if (two.onFloor && Math.abs(two.x - wantX) < 90) jump = true;
        two.facing = 1;
        if (!two.onFloor && two.vy < -1 && two.y < GROUND_Y - 90) shoot(two);
      } else if (ball.free) {
        // Chase a loose ball.
        if (ball.x > two.x + 10) right = true;
        else if (ball.x < two.x - 10) left = true;
        if (two.onFloor && ball.y < two.y - 40) jump = true;
      } else {
        // Defend: get between the carrier and the dome, jump to contest.
        const target = one.x + 70;
        if (target > two.x + 10) right = true;
        else if (target < two.x - 10) left = true;
        if (two.onFloor && Math.abs(two.x - one.x) < 130 && !one.onFloor) jump = true;
      }

      physics(two, left, right, jump);
    }

    function step() {
      if (shotCooldown > 0) shotCooldown--;
      if (catchLock > 0) catchLock--;
      if (flash) {
        flash.ttl--;
        if (flash.ttl <= 0) flash = null;
      }

      if (!over) {
        physics(one, keys.has("a"), keys.has("d"), keys.has("w"));
        if (keys.has("s")) shoot(one);

        if (mode === "cpu") {
          cpuTurn();
        } else {
          physics(two, keys.has("arrowleft"), keys.has("arrowright"), keys.has("arrowup"));
          if (keys.has("arrowdown")) shoot(two);
        }

        // The grounding rule: you may not hold the ball while touching down.
        for (const fighter of [one, two]) {
          if (fighter.hasBall && fighter.onFloor && !onTramp(fighter) && shotCooldown === 0) {
            const other = fighter === one ? two : one;
            resetPossession(other, "Grounded", `${fighter.name} held it on the floor — turnover`);
            break;
          }
        }

        if (ball.free) {
          ball.vy += GRAVITY * 0.82;
          ball.x += ball.vx;
          ball.y += ball.vy;

          // Through the towel triangle, moving toward the dome.
          if (
            ball.live &&
            ball.vx > 0 &&
            ball.x + BALL_R >= GOAL.x &&
            ball.x - BALL_R <= GOAL.x + 26 &&
            ball.y > GOAL.yTop &&
            ball.y < GOAL.yBottom
          ) {
            const shooter = ball.shooter ?? one;
            const points = pointsForShot(ball.shotFrom ?? 0);
            shooter.score += points;
            ball.live = false;
            if (shooter.score >= WIN_SCORE) {
              over = true;
              let sub = "Press R to run it back";
              // Player one is the human in both modes; the CPU earns nothing.
              if (shooter === one) {
                award(ONLINE_WIN_PAYOUT, "Won a game of Dooramp Online");
                sub = `+Ð${ONLINE_WIN_PAYOUT} Doo Dollars · press R to run it back`;
              }
              flash = { text: `${shooter.name} wins`, sub, ttl: 10_000 };
            } else {
              resetPossession(
                shooter === one ? two : one,
                `${points} point${points > 1 ? "s" : ""}`,
                `${shooter.name} — ${shooter.score}`,
              );
            }
          }

          // Blocks: a defender's body in the flight path deflects it.
          for (const fighter of [one, two]) {
            if (catchLock > 0) continue;
            const dx = fighter.x - ball.x;
            const dy = fighter.y - ball.y;
            if (Math.hypot(dx, dy) < PLAYER_R + BALL_R) {
              if (ball.live && ball.shooter !== null && ball.shooter !== fighter) {
                ball.live = false;
                flash = { text: "Blocked", sub: `${fighter.name} got a hand on it`, ttl: 70 };
                ball.vx = -ball.vx * 0.4;
                ball.vy = -5;
              } else {
                giveBallTo(fighter);
              }
              break;
            }
          }

          // Off the dome face, or off the walls and floor.
          const domeDx = ball.x - DOME.cx;
          const domeDy = ball.y - DOME.cy;
          if (Math.hypot(domeDx, domeDy) < DOME.r + BALL_R && ball.y < GROUND_Y) {
            const angle = Math.atan2(domeDy, domeDx);
            ball.x = DOME.cx + Math.cos(angle) * (DOME.r + BALL_R);
            ball.vx = -Math.abs(ball.vx) * 0.55;
            ball.vy *= 0.75;
            ball.live = false;
          }

          if (ball.y > GROUND_Y - BALL_R) {
            ball.y = GROUND_Y - BALL_R;
            ball.vy = -Math.abs(ball.vy) * 0.52;
            ball.vx *= 0.9;
            ball.live = false;
            if (Math.abs(ball.vy) < 1.4) ball.vy = 0;
          }
          if (ball.x < BALL_R) {
            ball.x = BALL_R;
            ball.vx = Math.abs(ball.vx) * 0.6;
          }
        } else {
          const carrier = one.hasBall ? one : two;
          ball.x = carrier.x + carrier.facing * (PLAYER_R + 4);
          ball.y = carrier.y - 4;
        }
      } else if (keys.has("r")) {
        one.score = 0;
        two.score = 0;
        over = false;
        ball.live = true;
        resetPossession(one, "Run it back", "First to 11");
      }

      draw();
    }

    function draw() {
      // Floor and sky.
      const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      sky.addColorStop(0, "#16213e");
      sky.addColorStop(1, "#1a1a2e");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.fillStyle = "#0f3460";
      ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);

      // The dome.
      ctx.beginPath();
      ctx.arc(DOME.cx, DOME.cy, DOME.r, Math.PI, 0);
      ctx.fillStyle = "#1f2a4a";
      ctx.fill();
      ctx.strokeStyle = "#3c4a78";
      ctx.lineWidth = 2;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(DOME.cx, DOME.cy, (DOME.r / 5) * i, Math.PI, 0);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(DOME.cx, DOME.cy, DOME.r, Math.PI, 0);
      ctx.stroke();

      // The towel-marked triangle.
      ctx.beginPath();
      ctx.moveTo(GOAL.x, GOAL.yBottom);
      ctx.lineTo(GOAL.x + 30, (GOAL.yTop + GOAL.yBottom) / 2);
      ctx.lineTo(GOAL.x, GOAL.yTop);
      ctx.closePath();
      ctx.fillStyle = "rgba(220,38,38,0.35)";
      ctx.fill();
      ctx.strokeStyle = "#DC2626";
      ctx.lineWidth = 3;
      ctx.stroke();

      // The trampoline.
      ctx.fillStyle = "#101a33";
      ctx.fillRect(TRAMP.x, TRAMP.y, TRAMP.w, TRAMP.h);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.strokeRect(TRAMP.x, TRAMP.y, TRAMP.w, TRAMP.h);
      ctx.fillStyle = "#223055";
      for (let x = TRAMP.x + 10; x < TRAMP.x + TRAMP.w; x += 22) {
        ctx.fillRect(x, TRAMP.y + TRAMP.h, 4, GROUND_Y - TRAMP.y - TRAMP.h);
      }

      // Three-point mark.
      ctx.strokeStyle = "rgba(160,160,160,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(GOAL.x - 460, GROUND_Y);
      ctx.lineTo(GOAL.x - 460, GROUND_Y - 26);
      ctx.stroke();

      // Players.
      for (const fighter of [one, two]) {
        ctx.beginPath();
        ctx.arc(fighter.x, fighter.y, PLAYER_R, 0, Math.PI * 2);
        ctx.fillStyle = fighter.color;
        ctx.fill();
        if (fighter.hasBall) {
          ctx.strokeStyle = "#eaeaea";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        // Which way they are facing.
        ctx.fillStyle = "#0f1424";
        ctx.fillRect(fighter.x + fighter.facing * 6 - 2, fighter.y - 6, 4, 4);
      }

      // Ball.
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
      ctx.fillStyle = "#eaeaea";
      ctx.fill();

      // Scoreline.
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = one.color;
      ctx.fillText(`${one.name}  ${one.score}`, 20, 34);
      ctx.textAlign = "right";
      ctx.fillStyle = two.color;
      ctx.fillText(`${two.score}  ${two.name}`, WIDTH - 20, 34);
      ctx.textAlign = "center";
      ctx.fillStyle = "#a0a0a0";
      ctx.font = "11px system-ui, sans-serif";
      ctx.fillText(`FIRST TO ${WIN_SCORE}`, WIDTH / 2, 30);

      if (flash) {
        ctx.fillStyle = "rgba(15,20,36,0.72)";
        ctx.fillRect(0, HEIGHT / 2 - 62, WIDTH, 124);
        ctx.fillStyle = "#eaeaea";
        ctx.font = "bold 40px system-ui, sans-serif";
        ctx.fillText(flash.text.toUpperCase(), WIDTH / 2, HEIGHT / 2 - 6);
        ctx.fillStyle = "#a0a0a0";
        ctx.font = "15px system-ui, sans-serif";
        ctx.fillText(flash.sub, WIDTH / 2, HEIGHT / 2 + 26);
      }
    }

    let raf = 0;
    const loop = () => {
      step();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [mode, round]);

  if (!mode) {
    return (
      <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-6 sm:p-8 space-y-5">
        <div className="space-y-3 text-ndl-muted text-sm leading-relaxed">
          <p>
            One tramp, one dome, one towel-marked triangle. Get height off the
            tramp, put the ball through the triangle, and keep your feet off the
            floor while you are holding it — <span className="text-ndl-text">grounding is a turnover</span>,
            same as the real thing.
          </p>
          <p>
            Shots from behind the far mark are worth 3, from mid-floor 2, from
            under the dome 1. First to {WIN_SCORE} wins.
          </p>
        </div>
        <p className="text-ndl-muted text-sm">
          Winning pays <span className="text-ndl-gold font-semibold">Ð{ONLINE_WIN_PAYOUT} Doo Dollars</span>.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setMode("cpu")}
            className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            Play the CPU
          </button>
          <button
            type="button"
            onClick={() => setMode("local")}
            className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
          >
            Two players, one keyboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <DooBalance />
      </div>

      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="w-full h-auto rounded-lg border border-ndl-surface bg-ndl-primary touch-none"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3">
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-accent mb-2">
            Player 1
          </p>
          <p className="text-ndl-muted text-xs leading-relaxed">
            <span className="text-ndl-text font-semibold">A</span> /{" "}
            <span className="text-ndl-text font-semibold">D</span> move ·{" "}
            <span className="text-ndl-text font-semibold">W</span> jump ·{" "}
            <span className="text-ndl-text font-semibold">S</span> shoot
          </p>
        </div>
        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3">
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-gold mb-2">
            {mode === "cpu" ? "CPU" : "Player 2"}
          </p>
          <p className="text-ndl-muted text-xs leading-relaxed">
            {mode === "cpu" ? (
              "Runs itself. It will contest your shots, so get height first."
            ) : (
              <>
                <span className="text-ndl-text font-semibold">←</span> /{" "}
                <span className="text-ndl-text font-semibold">→</span> move ·{" "}
                <span className="text-ndl-text font-semibold">↑</span> jump ·{" "}
                <span className="text-ndl-text font-semibold">↓</span> shoot
              </>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setRound((value) => value + 1)}
          className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
        >
          Restart
        </button>
        <button
          type="button"
          onClick={() => setMode(null)}
          className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
        >
          Change mode
        </button>
      </div>

      <p className="text-ndl-muted text-xs">
        Keyboard only — a phone has nothing to press. Needs a laptop or desktop.
      </p>
    </div>
  );
}

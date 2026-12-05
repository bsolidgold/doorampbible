"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Everything on this court is measured from the real thing. The rulebook puts
 * the tramp at 14 feet and the dome 4 feet off it; the dome is about ten feet
 * across and stands roughly as tall as a player. Working in feet and
 * converting once keeps those proportions honest — the first pass had a player
 * a third of the size they should have been, which made the tramp look like a
 * swimming pool.
 */
const FT = 27.8;
const WIDTH = 1000;
const HEIGHT = 620;
/** The grass. The tramp is in-ground, so its bed sits flush with this. */
const GROUND_Y = 480;

const GRAVITY = 0.52;
const MOVE_SPEED = 4.4;
const JUMP_FROM_GRASS = 7;
/** Every tramp bounce is at least this, with no winding up. */
const BOUNCE_BASE = 11;
/** What a fully held W gets you — roughly three times the height. */
const BOUNCE_MAX = 19;

const BALL_R = 10;
/** A player, heel to crown: five and a half feet. */
const BODY_H = Math.round(5.5 * FT);
const HEAD_R = 14;

/** The in-ground trampoline, fourteen feet across and flush with the grass. */
const TRAMP_CX = 60 + (14 * FT) / 2;
const TRAMP_RX = (14 * FT) / 2;
const TRAMP = { x1: TRAMP_CX - TRAMP_RX, x2: TRAMP_CX + TRAMP_RX };

/** The climbing dome: ten feet wide, sitting four feet off the tramp. */
const DOME = { cx: TRAMP.x2 + 4 * FT + 5 * FT, r: 5 * FT };

/**
 * The dome is drawn as a faceted side-on outline — deliberately angular, not a
 * smooth arc. These are the vertices of that outline, left to right.
 */
const DOME_SEGS = 5;
const DOME_PTS: { x: number; y: number }[] = Array.from(
  { length: DOME_SEGS + 1 },
  (_, i) => {
    const t = Math.PI + (Math.PI * i) / DOME_SEGS;
    return {
      x: DOME.cx + Math.cos(t) * DOME.r,
      y: GROUND_Y + Math.sin(t) * DOME.r * 0.95,
    };
  },
);

/** Height of the faceted outline at a given x, for drawing and for bounces. */
function outlineY(x: number): number {
  for (let i = 0; i + 1 < DOME_PTS.length; i++) {
    const a = DOME_PTS[i];
    const b = DOME_PTS[i + 1];
    if (x >= a.x && x <= b.x) {
      const t = (x - a.x) / (b.x - a.x || 1);
      return a.y + (b.y - a.y) * t;
    }
  }
  return GROUND_Y;
}

/** The outward normal of whichever face sits above a given x. */
function outlineNormal(x: number): { nx: number; ny: number } {
  for (let i = 0; i + 1 < DOME_PTS.length; i++) {
    const a = DOME_PTS[i];
    const b = DOME_PTS[i + 1];
    if (x >= a.x && x <= b.x) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      // Perpendicular, flipped to point away from the ground.
      return { nx: dy / len, ny: -dx / len };
    }
  }
  return { nx: 0, ny: -1 };
}

/**
 * The goal is the whole of the dome's second front panel — the full face
 * between the first and second joints up the near slope. The bottom wedge
 * below it is frame, not goal.
 */
const GOAL_LEFT = DOME_PTS[1].x;
const GOAL_RIGHT = DOME_PTS[2].x;
const GOAL_TOP = DOME_PTS[1].y;

/** You cannot walk through the dome. */
const MAX_X = DOME.cx - DOME.r - 14;

function onTramp(x: number): boolean {
  return x > TRAMP.x1 && x < TRAMP.x2;
}

type BallState = "dead" | "tramped" | "live";

interface Player {
  x: number;
  y: number; // feet
  vx: number;
  vy: number;
  onGround: boolean;
  holding: boolean;
  /** Frames spent on the floor while holding — grounding if it runs out. */
  groundedFor: number;
  /** Landings made while holding. The first is free; the second is grounding. */
  landingsHeld: number;
  wasOnGround: boolean;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: BallState;
  /** Brief lock after a toss so you do not instantly regrab. */
  lock: number;
}

interface Flash {
  text: string;
  sub: string;
  ttl: number;
  tone: "good" | "bad" | "info";
}

export function DoorampOnline() {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maybeCtx = canvas.getContext("2d");
    if (!maybeCtx) return;
    const ctx: CanvasRenderingContext2D = maybeCtx;

    /* ----------------------------------------------------------- input */

    const keys = new Set<string>();
    const mouse = { x: 600, y: 180, down: false };
    let shotCharge = 0;
    let tossCharge = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["a", "d", "w", " "].includes(k)) e.preventDefault();
      keys.add(k);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());

    function pointerPos(e: MouseEvent) {
      const r = canvas!.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * WIDTH;
      mouse.y = ((e.clientY - r.top) / r.height) * HEIGHT;
    }
    const onMove = (e: MouseEvent) => pointerPos(e);
    const onDown = (e: MouseEvent) => {
      if (e.button === 0) {
        pointerPos(e);
        mouse.down = true;
      }
    };
    const onUp = (e: MouseEvent) => {
      if (e.button === 0) mouse.down = false;
    };
    const onContext = (e: Event) => e.preventDefault();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("contextmenu", onContext);

    /* ----------------------------------------------------------- state */

    const player: Player = {
      x: 250,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      onGround: true,
      holding: false,
      groundedFor: 0,
      landingsHeld: 0,
      wasOnGround: true,
    };

    const ball: Ball = { x: 0, y: 0, vx: 0, vy: 0, state: "dead", lock: 0 };

    let flash: Flash | null = null;
    let score = 0;
    let attempts = 0;
    let popCooldown = 0;
    let wHeld = 0;
    let spaceWasDown = false;
    /** True while the Space press that caught the ball is still held. */
    let spaceLatched = false;
    let shake = 0;

    function say(text: string, sub: string, tone: Flash["tone"] = "info") {
      flash = { text, sub, ttl: 80, tone };
    }

    /** Drops a fresh ball onto the tramp so it can be popped up. */
    function serve() {
      ball.x = TRAMP_CX + (Math.random() * 120 - 60);
      ball.y = 40;
      ball.vx = 0;
      ball.vy = 4;
      ball.state = "dead";
      ball.lock = 0;
      player.holding = false;
      player.groundedFor = 0;
      player.landingsHeld = 0;
    }

    serve();
    say("Pop it up", "Let it hit the tramp, then meet it with your head or knee");

    /* --------------------------------------------------------- helpers */

    /** Where the ball sits while carried. */
    function carryPos() {
      return { x: player.x + 20, y: player.y - BODY_H - 2 };
    }

    function headCentre() {
      return { x: player.x, y: player.y - BODY_H + HEAD_R };
    }

    function kneeCentre() {
      return { x: player.x + 6, y: player.y - BODY_H * 0.40 };
    }

    function turnover(text: string, sub: string) {
      say(text, sub, "bad");
      serve();
    }

    /* ----------------------------------------------------------- update */

    function stepPlayer() {
      wHeld = keys.has("w") ? wHeld + 1 : 0;
      const left = keys.has("a");
      const right = keys.has("d");
      player.vx = left && !right ? -MOVE_SPEED : right && !left ? MOVE_SPEED : 0;
      player.x = Math.max(28, Math.min(MAX_X, player.x + player.vx));

      player.vy += GRAVITY;
      player.y += player.vy;

      if (player.y >= GROUND_Y) {
        player.y = GROUND_Y;
        // The tramp throws you back up; grass does not.
        if (onTramp(player.x)) {
          /*
           * Every bounce off the tramp is the same decent height, regardless
           * of what you came down with. Building up from tiny hops was just
           * something to sit through. Holding W loads a bigger one — the
           * longer it is held, the higher it sends you.
           */
          const charge = Math.min(1, wHeld / 45);
          const bounce = BOUNCE_BASE + charge * (BOUNCE_MAX - BOUNCE_BASE);
          player.vy = -bounce;
          player.onGround = false;
        } else {
          player.vy = 0;
          player.onGround = true;
        }
      } else {
        player.onGround = false;
      }

      if (keys.has("w") && player.onGround && !onTramp(player.x)) {
        player.vy = -JUMP_FROM_GRASS;
        player.onGround = false;
      }

      /*
       * Grounding. You get one free bounce holding the ball — land once and
       * you may shoot off it — but a second landing without bobbling in
       * between is grounding, and so is loitering on that first one.
       */
      const justLanded = player.onGround && !player.wasOnGround;
      if (player.holding && justLanded) player.landingsHeld += 1;

      if (player.holding && player.onGround) {
        player.groundedFor += 1;
        if (player.landingsHeld > 1) {
          turnover("Grounding", "That was your second bounce — bobble between them");
        } else if (player.groundedFor > 72) {
          turnover("Grounding", "Shoot off your free bounce, or bobble");
        }
      } else if (!player.onGround) {
        player.groundedFor = 0;
      }
      player.wasOnGround = player.onGround;
    }

    function stepBall() {
      if (player.holding) {
        const c = carryPos();
        ball.x = c.x;
        ball.y = c.y;
        ball.vx = 0;
        ball.vy = 0;
        return;
      }

      if (ball.lock > 0) ball.lock -= 1;

      ball.vy += GRAVITY;
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.vx *= 0.995;

      if (ball.x < BALL_R) {
        ball.x = BALL_R;
        ball.vx = Math.abs(ball.vx) * 0.6;
      }

      /*
       * The frame is solid everywhere except the gold panel. The ball comes
       * off the bars; only the goal lets it through.
       */
      const domeL = DOME_PTS[0].x;
      const domeR = DOME_PTS[DOME_PTS.length - 1].x;
      const inGoalColumn = ball.x > GOAL_LEFT && ball.x < GOAL_RIGHT;
      if (!inGoalColumn && ball.x > domeL - BALL_R && ball.x < domeR + BALL_R) {
        const surface = outlineY(Math.max(domeL, Math.min(domeR, ball.x)));
        if (ball.y + BALL_R > surface && ball.y < GROUND_Y) {
          const { nx, ny } = outlineNormal(Math.max(domeL, Math.min(domeR, ball.x)));
          // Lift it back out to the surface, then bounce off that face.
          ball.x += nx * (surface - (ball.y + BALL_R)) * -1 * 0.5;
          ball.y = surface - BALL_R;
          const dot = ball.vx * nx + ball.vy * ny;
          if (dot < 0) {
            ball.vx = (ball.vx - 2 * dot * nx) * 0.52;
            ball.vy = (ball.vy - 2 * dot * ny) * 0.52;
          }
        }
      }

      if (ball.y >= GROUND_Y - BALL_R) {
        ball.y = GROUND_Y - BALL_R;
        if (onTramp(ball.x)) {
          /*
           * The tramp has to throw the ball back up past knee and head height,
           * or a pop up is literally unreachable. At this gravity a bounce of
           * 12 carries it about four and a half feet, which is chest high on
           * the way down — the first pass used 6 and the ball never rose above
           * an ankle, so the whole game was unplayable.
           */
          ball.vy = -Math.min(15, Math.max(12, Math.abs(ball.vy) * 0.82));
          ball.vx *= 0.94;
          if (ball.state === "dead") ball.state = "tramped";
        } else {
          // Grass kills it.
          ball.vy = -Math.abs(ball.vy) * 0.3;
          ball.vx *= 0.7;
          if (Math.abs(ball.vy) < 2) ball.vy = 0;
          if (ball.state !== "dead") {
            ball.state = "dead";
            say("Dead ball", "It touched the grass — get it back on the tramp", "bad");
          }
        }
      }
    }

    /** Pop ups happen on their own: a falling ball meeting a head or knee. */
    function tryPopUp() {
      if (player.holding || ball.state !== "tramped" || popCooldown > 0) return;
      // Must be on its way down, with a little slack around the apex.
      if (ball.vy <= -1.5) return;

      const head = headCentre();
      const knee = kneeCentre();
      /*
       * These zones are deliberately forgiving. Measured tight, the ball sailed
       * a hand's width past your head and nothing happened, which read as the
       * game ignoring you rather than as a miss.
       */
      const hitHead = Math.hypot(ball.x - head.x, ball.y - head.y) < HEAD_R + BALL_R + 22;
      const hitKnee = Math.hypot(ball.x - knee.x, ball.y - knee.y) < BALL_R + 36;

      if (hitHead || hitKnee) {
        ball.state = "live";
        ball.vy = -11.5;
        ball.vx += player.vx * 0.5;
        popCooldown = 12;
        shake = 5;
        say(hitHead ? "Popped — header" : "Popped — knee", "It is live. Grab it with Space", "good");
      }
    }

    /** The middle of the player, for working out what is within arm's reach. */
    function bodyCentre() {
      return { x: player.x, y: player.y - BODY_H * 0.55 };
    }

    function tryGrab() {
      if (player.holding || ball.lock > 0) return;
      if (ball.state !== "live") return;
      // Measured from the body, so a ball at your feet is reachable. Anchoring
      // this at the carry point above the head made low balls ungrabbable.
      const c = bodyCentre();
      const reach = Math.hypot(ball.x - c.x, ball.y - c.y);
      if (reach < BODY_H * 0.72) {
        player.holding = true;
        player.groundedFor = 0;
        player.landingsHeld = player.onGround ? 1 : 0;
      }
    }

    function toss(power: number) {
      if (!player.holding) return;
      const c = carryPos();
      player.holding = false;
      player.landingsHeld = 0;
      ball.x = c.x;
      ball.y = c.y;
      ball.vx = player.vx * 0.5;
      ball.vy = -(7 + power * 11);
      ball.state = "live";
      ball.lock = 9;
    }

    function shoot(power: number) {
      if (!player.holding) return;
      const c = carryPos();
      player.holding = false;
      player.landingsHeld = 0;
      const dx = mouse.x - c.x;
      const dy = mouse.y - c.y;
      const len = Math.hypot(dx, dy) || 1;
      const speed = 17 + power * 15;
      ball.x = c.x;
      ball.y = c.y;
      ball.vx = (dx / len) * speed;
      ball.vy = (dy / len) * speed;
      ball.state = "live";
      ball.lock = 12;
      attempts += 1;
    }

    /**
     * A point for the ball being inside the gold panel, however it got there.
     * Testing for a left-to-right crossing of one plane missed every ball that
     * arced over the frame and dropped in, which looked exactly like a goal
     * and scored nothing.
     */
    function checkGoal() {
      if (ball.state !== "live") return;
      const inColumn = ball.x > GOAL_LEFT - BALL_R && ball.x < GOAL_RIGHT + BALL_R;
      const panelTop = outlineY(Math.max(GOAL_LEFT, Math.min(GOAL_RIGHT, ball.x)));
      if (inColumn && ball.y > panelTop && ball.y < GROUND_Y) {
        score += 1;
        shake = 14;
        say("Score", "One point — pop it up again", "good");
        ball.state = "dead";
        window.setTimeout(serve, 450);
      }
    }

    /* ------------------------------------------------------------ input */

    function handleInput() {
      const spaceDown = keys.has(" ");

      /*
       * Shooting wins over bobbling. Two things used to steal the shot: the
       * same Space press that caught the ball carried straight on into a toss,
       * and holding Space while aiming tossed the ball out of your hands. So a
       * catch now locks that press out, and an armed shot suppresses the toss
       * entirely.
       */
      const aiming = mouse.down && player.holding;

      if (spaceDown && !player.holding) {
        const had = player.holding;
        tryGrab();
        // The press that caught it must be released before it can toss.
        if (!had && player.holding) spaceLatched = true;
      } else if (spaceDown && player.holding && !spaceLatched && !aiming) {
        tossCharge = Math.min(1, tossCharge + 0.035);
      } else if (!spaceDown && spaceWasDown && player.holding && !spaceLatched && !aiming) {
        toss(tossCharge);
        tossCharge = 0;
      }
      if (!spaceDown) {
        tossCharge = 0;
        spaceLatched = false;
      }
      spaceWasDown = spaceDown;

      if (aiming) {
        shotCharge = Math.min(1, shotCharge + 0.028);
      } else if (!mouse.down && shotCharge > 0 && player.holding) {
        shoot(shotCharge);
        shotCharge = 0;
      }
      if (!player.holding) shotCharge = 0;
    }

    /* ------------------------------------------------------------- draw */

    function drawCourt() {
      const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, "#101a36");
      sky.addColorStop(1, "#1b2b4d");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, WIDTH, GROUND_Y);

      // Back fence, for depth.
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 2;
      for (let x = 20; x < WIDTH; x += 26) {
        ctx.beginPath();
        ctx.moveTo(x, GROUND_Y - 96);
        ctx.lineTo(x, GROUND_Y - 18);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y - 92);
      ctx.lineTo(WIDTH, GROUND_Y - 92);
      ctx.stroke();

      // Grass.
      const grass = ctx.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
      grass.addColorStop(0, "#2f5d33");
      grass.addColorStop(1, "#1d3b21");
      ctx.fillStyle = grass;
      ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);

      // The in-ground tramp: a bed sunk flush into the grass.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(TRAMP_CX, GROUND_Y, TRAMP_RX, 30, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#23262e";
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#1c5fa8";
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.10)";
      for (let i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(TRAMP_CX, GROUND_Y, (TRAMP_RX / 5) * i, (30 / 5) * i, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // The dome: an outline in straight lines, with the frame showing as
      // triangles. Plain on purpose — the goal panel is the only thing that
      // needs to catch the eye.
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      const FRAME = "#7f8aa3";

      // Inner band, to give the frame its geometry.
      const innerPts = Array.from({ length: 4 }, (_, i) => {
        const t = Math.PI + (Math.PI * i) / 3;
        return {
          x: DOME.cx + Math.cos(t) * DOME.r * 0.52,
          y: GROUND_Y + Math.sin(t) * DOME.r * 0.52 * 0.95,
        };
      });

      ctx.strokeStyle = FRAME;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.75;
      // Struts from the outline in to the inner band, making the triangles.
      for (let i = 0; i < DOME_PTS.length; i++) {
        const target = innerPts[Math.round((i / DOME_SEGS) * (innerPts.length - 1))];
        ctx.beginPath();
        ctx.moveTo(DOME_PTS[i].x, DOME_PTS[i].y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
      }
      // Inner band itself, and its legs to the grass.
      ctx.beginPath();
      ctx.moveTo(innerPts[0].x, innerPts[0].y);
      for (const pt of innerPts.slice(1)) ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      for (const pt of innerPts.slice(1, -1)) {
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x, GROUND_Y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // The outline.
      ctx.strokeStyle = FRAME;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(DOME_PTS[0].x, DOME_PTS[0].y);
      for (const pt of DOME_PTS.slice(1)) ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      // Ground line under the dome.
      ctx.beginPath();
      ctx.moveTo(DOME_PTS[0].x, GROUND_Y);
      ctx.lineTo(DOME_PTS[DOME_PTS.length - 1].x, GROUND_Y);
      ctx.stroke();

      // The goal panel, picked out in gold: the whole second face up the near
      // slope. Everything inside it is the opening.
      ctx.beginPath();
      ctx.moveTo(GOAL_LEFT, GOAL_TOP);
      ctx.lineTo(GOAL_RIGHT, DOME_PTS[2].y);
      ctx.lineTo(GOAL_RIGHT, GROUND_Y);
      ctx.lineTo(GOAL_LEFT, GROUND_Y);
      ctx.closePath();
      ctx.fillStyle = "rgba(212,175,55,0.13)";
      ctx.fill();
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.lineJoin = "miter";
      ctx.lineCap = "butt";
      ctx.restore();
    }

    function drawPlayer() {
      const topY = player.y - BODY_H;
      ctx.save();
      // Legs.
      ctx.strokeStyle = "#101828";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(player.x, player.y - BODY_H * 0.46);
      ctx.lineTo(player.x - 11, player.y);
      ctx.moveTo(player.x, player.y - BODY_H * 0.46);
      ctx.lineTo(player.x + 13, player.y);
      ctx.stroke();
      // Torso.
      ctx.fillStyle = "#DC2626";
      const torsoTop = topY + HEAD_R * 2;
      ctx.beginPath();
      ctx.roundRect(player.x - 15, torsoTop, 31, player.y - BODY_H * 0.46 - torsoTop + 4, 7);
      ctx.fill();
      // Head.
      const head = headCentre();
      ctx.beginPath();
      ctx.arc(head.x, head.y, HEAD_R, 0, Math.PI * 2);
      ctx.fillStyle = "#e8c9a0";
      ctx.fill();
      ctx.fillStyle = "#2a1f18";
      ctx.beginPath();
      ctx.arc(head.x, head.y - 3, HEAD_R, Math.PI * 1.05, Math.PI * 2.1);
      ctx.fill();
      // Arms reach for the ball when it is close.
      ctx.strokeStyle = "#e8c9a0";
      ctx.lineWidth = 8;
      const shoulder = { x: player.x + 6, y: torsoTop + 12 };
      const armLen = BODY_H * 0.42;
      const toBall = Math.hypot(ball.x - shoulder.x, ball.y - shoulder.y);
      ctx.beginPath();
      ctx.moveTo(shoulder.x, shoulder.y);
      if (player.holding || toBall < armLen * 1.5) {
        // Reach toward the ball, but only as far as an arm actually goes.
        const t = Math.min(1, armLen / Math.max(toBall, 1));
        ctx.lineTo(shoulder.x + (ball.x - shoulder.x) * t, shoulder.y + (ball.y - shoulder.y) * t);
      } else {
        ctx.lineTo(shoulder.x + 16, shoulder.y + armLen * 0.8);
      }
      ctx.stroke();
      ctx.lineCap = "butt";
      ctx.restore();

      // Knee marker, so you can see where a pop up lands.
      if (!player.holding && ball.state === "tramped") {
        const knee = kneeCentre();
        ctx.beginPath();
        ctx.arc(knee.x, knee.y, 36, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(212,175,55,0.5)";
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(headCentre().x, headCentre().y, HEAD_R + 20, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function drawAim() {
      if (!player.holding || shotCharge <= 0) return;
      const c = carryPos();
      const dx = mouse.x - c.x;
      const dy = mouse.y - c.y;
      const len = Math.hypot(dx, dy) || 1;
      const speed = 17 + shotCharge * 15;
      let sx = c.x;
      let sy = c.y;
      const svx = (dx / len) * speed;
      let svy = (dy / len) * speed;

      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      for (let i = 0; i < 48; i++) {
        svy += GRAVITY;
        sx += svx;
        sy += svy;
        if (sy > GROUND_Y || sx > WIDTH) break;
        if (i % 2 === 0) {
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Power bar above the player.
      const w = 54;
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(player.x - w / 2, player.y - BODY_H - 38, w, 7);
      ctx.fillStyle = shotCharge > 0.85 ? "#DC2626" : "#D4AF37";
      ctx.fillRect(player.x - w / 2, player.y - BODY_H - 38, w * shotCharge, 7);
    }

    function drawBall() {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
      ctx.fillStyle = ball.state === "dead" ? "#6b7280" : "#f3f4f6";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle =
        ball.state === "live" ? "#D4AF37" : ball.state === "tramped" ? "#60a5fa" : "#374151";
      ctx.stroke();
      if (ball.state === "live") {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, BALL_R + 5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(212,175,55,0.35)";
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawHud() {
      ctx.save();
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = "#eaeaea";
      ctx.fillText(`POINTS  ${score}`, 18, 28);
      ctx.fillStyle = "#a0a0a0";
      ctx.fillText(`SHOTS  ${attempts}`, 18, 48);

      ctx.textAlign = "right";
      const label =
        ball.state === "dead"
          ? "DEAD — needs the tramp"
          : ball.state === "tramped"
            ? "HALF LIVE — pop it with head or knee"
            : "LIVE";
      ctx.fillStyle =
        ball.state === "live" ? "#D4AF37" : ball.state === "tramped" ? "#60a5fa" : "#9ca3af";
      ctx.fillText(label, WIDTH - 18, 28);

      if (player.holding) {
        const danger = player.groundedFor > 12;
        ctx.fillStyle = danger ? "#DC2626" : "#a0a0a0";
        ctx.fillText(danger ? "BOBBLE NOW" : "HOLDING — Space to bobble", WIDTH - 18, 48);
      }

      if (flash) {
        ctx.textAlign = "center";
        const alpha = Math.min(1, flash.ttl / 30);
        ctx.globalAlpha = alpha;
        ctx.fillStyle =
          flash.tone === "good" ? "#D4AF37" : flash.tone === "bad" ? "#DC2626" : "#eaeaea";
        ctx.font = "900 30px system-ui, sans-serif";
        ctx.fillText(flash.text.toUpperCase(), WIDTH / 2, 86);
        ctx.font = "500 13px system-ui, sans-serif";
        ctx.fillStyle = "rgba(234,234,234,0.75)";
        ctx.fillText(flash.sub, WIDTH / 2, 108);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    function draw() {
      ctx.save();
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        shake *= 0.86;
        if (shake < 0.4) shake = 0;
      }
      drawCourt();
      drawBall();
      drawPlayer();
      drawAim();
      ctx.restore();
      drawHud();
    }

    /* ------------------------------------------------------------- loop */

    let raf = 0;
    const step = () => {
      if (popCooldown > 0) popCooldown -= 1;
      handleInput();
      stepPlayer();
      stepBall();
      tryPopUp();
      checkGoal();
      if (flash) {
        flash.ttl -= 1;
        if (flash.ttl <= 0) flash = null;
      }
      draw();
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("contextmenu", onContext);
    };
  }, [started, round]);

  if (!started) {
    return (
      <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-6 sm:p-8 space-y-5">
        <div className="space-y-3 text-ndl-muted text-sm leading-relaxed">
          <p>
            One tramp, one dome, one towel-marked triangle. The ball has to hit
            the tramp, come down onto your{" "}
            <span className="text-ndl-text">head or knee</span> to pop up, and
            only then is it live and yours to take.
          </p>
          <p>
            Once you have it you cannot stand still with it —{" "}
            <span className="text-ndl-text">bobble</span> to keep it, or ground
            it and lose it.
          </p>
          <p className="text-ndl-muted">
            No opponent yet, and everything is worth one point. This is the
            groundwork — twos, threes and a CPU come next.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
        >
          Step on the tramp
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="w-full h-auto rounded-lg border border-ndl-surface bg-ndl-primary touch-none cursor-crosshair"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3">
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-accent mb-2">
            Controls
          </p>
          <ul className="text-ndl-muted text-xs leading-relaxed space-y-1">
            <li>
              <span className="text-ndl-text font-semibold">A / D</span> — move
            </li>
            <li>
              <span className="text-ndl-text font-semibold">W</span> — the tramp bounces you on its own; hold W to go much higher, the longer the higher
            </li>
            <li>
              <span className="text-ndl-text font-semibold">Space</span> — grab a live ball. Holding it, hold Space to bobble, longer for a higher toss
            </li>
            <li>
              <span className="text-ndl-text font-semibold">Left click</span> — shoot. Aim with the mouse, hold for power
            </li>
          </ul>
        </div>
        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3">
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-gold mb-2">
            The ball
          </p>
          <ul className="text-ndl-muted text-xs leading-relaxed space-y-1">
            <li>
              <span className="text-[#9ca3af] font-semibold">Grey</span> — dead. It needs to touch the tramp
            </li>
            <li>
              <span className="text-[#60a5fa] font-semibold">Blue</span> — half live. Meet it with your head or knee on the way down
            </li>
            <li>
              <span className="text-ndl-gold font-semibold">Gold</span> — live. Grab it, bobble it, score it
            </li>
            <li>Grass kills the ball. Keep it over the tramp.</li>
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setRound((v) => v + 1)}
          className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
        >
          Reset
        </button>
      </div>

      <p className="text-ndl-muted text-xs">
        Keyboard and mouse — a phone has nothing to press.
      </p>
    </div>
  );
}

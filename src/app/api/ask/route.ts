import Anthropic from "@anthropic-ai/sdk";
import { leagueContext, SYSTEM_PROMPT } from "@/lib/ndlContext";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_QUESTION_LENGTH = 400;

/**
 * Sonnet by default: plenty sharp for rulebook and stat questions, and a
 * fraction of Opus per question. Override with NDL_AI_MODEL in the hosting
 * environment ("claude-haiku-5-5" is cheaper still, "claude-opus-5-5" sharper).
 */
const MODEL = process.env.NDL_AI_MODEL || "claude-sonnet-5-5";

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      {
        error:
          "Dooramp AI is not switched on yet. The league needs to add an ANTHROPIC_API_KEY to the site's hosting settings.",
      },
      { status: 503 },
    );
  }

  let question: unknown;
  try {
    ({ question } = await request.json());
  } catch {
    return Response.json({ error: "Send a question." }, { status: 400 });
  }

  if (typeof question !== "string" || question.trim().length === 0) {
    return Response.json({ error: "Ask something first." }, { status: 400 });
  }

  if (question.length > MAX_QUESTION_LENGTH) {
    return Response.json(
      { error: `Keep it under ${MAX_QUESTION_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const client = new Anthropic();

  try {
    // The league reference is identical on every request, so it is cached as a
    // prompt prefix; only the question at the end changes.
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 1024,
      system: [
        {
          type: "text",
          text: SYSTEM_PROMPT,
        },
        {
          type: "text",
          text: `Reference material:\n\n${leagueContext()}`,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [{ role: "user", content: question.trim() }],
    });

    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta" &&
              event.delta.text
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }

          const final = await stream.finalMessage();
          if (final.stop_reason === "refusal") {
            controller.enqueue(
              encoder.encode("\n\n(Dooramp AI declined to answer that one.)"),
            );
          }
        } catch {
          controller.enqueue(
            encoder.encode("\n\n(Something went wrong mid-answer. Try asking again.)"),
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return Response.json(
        { error: "Dooramp AI's API key is not valid. The league needs to update it." },
        { status: 503 },
      );
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json(
        { error: "Too many questions at once. Give it a minute." },
        { status: 429 },
      );
    }
    return Response.json(
      { error: "Dooramp AI could not answer that. Try again." },
      { status: 500 },
    );
  }
}

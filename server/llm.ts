import type { IncomingMessage, ServerResponse } from "node:http";

/** Shared server-side helpers for the AI endpoints. The API key never leaves the server. */

export type Turn = { role: "user" | "assistant"; content: string };

export const hasAI = () => !!process.env.ANTHROPIC_API_KEY;

/** Call Claude; returns the reply text, or null on any failure/refusal (caller falls back). */
export async function callClaude(system: string, messages: Turn[], maxTokens = 2000): Promise<string | null> {
  if (!hasAI()) return null;
  try {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic();
    const params = {
      model: "claude-opus-5-5",
      max_tokens: maxTokens,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages,
    };
    // Cast: the fallback beta fields may be newer than the installed SDK's types.
    const response = await client.beta.messages.create(params as unknown as Parameters<typeof client.beta.messages.create>[0]);
    if (!("content" in response) || response.stop_reason === "refusal") return null;
    const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    return text || null;
  } catch (err) {
    // Log only the status — never user content.
    console.warn(`[ai] call failed (${(err as { status?: number }).status ?? "network"}); using offline mode`);
    return null;
  }
}

export function readJson<T>(req: IncomingMessage, limit = 50_000): Promise<T> {
  const pre = (req as IncomingMessage & { body?: unknown }).body;
  if (pre !== undefined && pre !== null && pre !== "") return Promise.resolve((typeof pre === "string" ? JSON.parse(pre) : pre) as never);
  return new Promise((resolve, reject) => {
    let d = "";
    req.on("data", (c) => {
      d += c;
      if (d.length > limit) reject(new Error("too large"));
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(d || "{}"));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

export function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function sanitizeTurns(input: unknown, max = 12): Turn[] {
  if (!Array.isArray(input)) return [];
  const turns = input
    .filter((m): m is Turn => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-max)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (turns.length && turns[0].role !== "user") turns.shift();
  return turns;
}

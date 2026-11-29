// @name agent-client
// @title Agent client
// @description Talk to Claude (raw HTTP Messages API) or an offline scripted agent; replies stream text + json-render specs into your UI.
// @shadcn -
//   const agent = createAgent({ provider: "anthropic", apiKey, system: catalog.prompt({ mode: "inline" }) });
//   await agent.send(messages, { onText(t) {}, onSpec(spec) {}, onDone(msg) {} });
//
// Sciter's fetch() returns the whole body (no streaming reader), so the reply is fetched in one
// request and then replayed through the json-render mixed-stream parser at reading speed: text and
// UI still appear progressively, and the parser/renderer path is the same as true streaming.
import { createMixedStreamParser } from "@/components/agent/json-render.js";

export const DEFAULT_MODEL = "claude-opus-5-5";

/** Replay a full reply through the stream parser in small chunks. */
export function replay(text, { onText, onSpec, onPatch, chunk = 24, interval = 16, signal } = {}) {
  return new Promise((resolve) => {
    const parser = createMixedStreamParser({ onText, onSpec, onPatch });
    let i = 0;
    const step = () => {
      if (signal?.aborted) { resolve(parser.end()); return; }
      parser.push(text.slice(i, i + chunk));
      i += chunk;
      if (i < text.length) setTimeout(step, interval); else resolve(parser.end());
    };
    step();
  });
}

function anthropicProvider({ apiKey, model = DEFAULT_MODEL, system, maxTokens = 16000, baseUrl = "https://api.anthropic.com", effort = "low" }) {
  return async function complete(messages) {
    if (!apiKey) throw new Error("No API key: set one in settings (provider: anthropic).");
    const res = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2026-10-21",
        // server-side fallback when a safety classifier declines (routes by refusal category)
        "anthropic-beta": "server-side-fallback-2026-07-01",
      },
      body: JSON.stringify({
        model, max_tokens: maxTokens, system,
        output_config: { effort },
        fallbacks: "default",
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    if (data.stop_reason === "refusal") return { text: "I can't help with that request.", raw: data };
    const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
    return { text, raw: data, stopReason: data.stop_reason };
  };
}

/**
 * Offline agent for demos and tests: picks a scripted reply by keyword. Replies use the same
 * text + ```spec format a real model produces. scripts: [{ match: /regex/, reply: "…" | (msg) => "…" }]
 */
function scriptedProvider({ scripts = [], fallback } = {}) {
  return async function complete(messages) {
    const last = [...messages].reverse().find((m) => m.role === "user");
    const text = typeof last?.content === "string" ? last.content : "";
    const hit = scripts.find((s) => s.match.test(text));
    const reply = hit ? (typeof hit.reply === "function" ? hit.reply(text) : hit.reply) : (typeof fallback === "function" ? fallback(text) : fallback || `You said: ${text}`);
    await new Promise((r) => setTimeout(r, 350)); // "thinking"
    return { text: reply };
  };
}

/**
 * createAgent({ provider: "anthropic" | "scripted", … }) → { send(messages, callbacks), provider }
 * callbacks: onText(delta), onSpec(spec), onPatch(patch), onDone({ text, spec }), onError(err), signal
 */
export function createAgent(opts = {}) {
  const complete = opts.provider === "anthropic" ? anthropicProvider(opts) : scriptedProvider(opts);
  return {
    provider: opts.provider || "scripted",
    async send(messages, cb = {}) {
      try {
        const { text } = await complete(messages);
        let spec = null;
        const finalSpec = await replay(text, { ...cb, chunk: opts.chunk, interval: opts.interval, onSpec: (s) => { spec = s; cb.onSpec?.(s); } });
        const out = { text, spec: spec ? finalSpec : null };
        cb.onDone?.(out);
        return out;
      } catch (e) {
        cb.onError?.(e);
        throw e;
      }
    },
  };
}

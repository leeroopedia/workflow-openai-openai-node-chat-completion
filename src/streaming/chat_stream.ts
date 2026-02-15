/**
 * Chat Completions — Streaming
 *
 * Provides two streaming approaches for the Chat Completions API:
 * 1. Low-level async iteration over raw chunks
 * 2. High-level event-driven stream with callbacks
 */

import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

export interface StreamCallbacks {
  /** Called for each content text delta. */
  onContentDelta?: (delta: string) => void;
  /** Called once with the complete message when streaming finishes. */
  onMessage?: (message: ChatCompletionMessageParam) => void;
  /** Called when the stream completes. */
  onDone?: () => void;
  /** Called if an error occurs during streaming. */
  onError?: (error: Error) => void;
}

export interface StreamConfig {
  /** Model identifier (e.g. "gpt-4o", "gpt-4o-mini"). */
  model: string;
  /** Conversation messages. */
  messages: ChatCompletionMessageParam[];
  /** Sampling temperature (0–2). */
  temperature?: number;
  /** Maximum number of tokens to generate. */
  maxCompletionTokens?: number;
}

/**
 * Stream a chat completion using the high-level `.stream()` helper.
 *
 * This uses the SDK's `ChatCompletionStream` which provides an event-driven
 * interface with automatic accumulation of the final response.
 *
 * @param client    - An initialized OpenAI client.
 * @param config    - Request parameters.
 * @param callbacks - Optional event handlers for content deltas, messages, etc.
 * @returns The accumulated final chat completion text.
 *
 * @example
 * ```ts
 * const client = createClient();
 * const text = await streamCompletion(client, {
 *   model: "gpt-4o",
 *   messages: [{ role: "user", content: "Tell me a story." }],
 * }, {
 *   onContentDelta: (delta) => process.stdout.write(delta),
 *   onDone: () => console.log("\n--- Done ---"),
 * });
 * ```
 */
export async function streamCompletion(
  client: OpenAI,
  config: StreamConfig,
  callbacks: StreamCallbacks = {},
): Promise<string> {
  const stream = client.chat.completions.stream({
    model: config.model,
    messages: config.messages,
    temperature: config.temperature,
    max_completion_tokens: config.maxCompletionTokens,
  });

  if (callbacks.onContentDelta) {
    stream.on("content", callbacks.onContentDelta);
  }

  if (callbacks.onMessage) {
    stream.on("message", callbacks.onMessage);
  }

  try {
    const finalCompletion = await stream.finalChatCompletion();
    callbacks.onDone?.();
    return finalCompletion.choices[0]?.message?.content ?? "";
  } catch (error) {
    callbacks.onError?.(error as Error);
    throw error;
  }
}

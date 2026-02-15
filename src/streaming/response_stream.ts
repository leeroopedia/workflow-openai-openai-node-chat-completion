/**
 * Responses API — Streaming
 *
 * Streams output from the Responses API using the event-driven
 * `ResponseStream` helper with text delta callbacks.
 */

import OpenAI from "openai";

export interface ResponseStreamCallbacks {
  /** Called for each text output delta. */
  onTextDelta?: (delta: string) => void;
  /** Called for each raw server event. */
  onEvent?: (event: unknown) => void;
  /** Called when the stream completes. */
  onDone?: () => void;
  /** Called if an error occurs during streaming. */
  onError?: (error: Error) => void;
}

export interface ResponseStreamConfig {
  /** Model identifier (e.g. "gpt-4o", "gpt-4o-mini"). */
  model: string;
  /** Input text prompt. */
  input: string;
  /** Sampling temperature (0–2). */
  temperature?: number;
  /** Maximum number of tokens to generate. */
  maxOutputTokens?: number;
  /** System-level instructions for the model. */
  instructions?: string;
}

/**
 * Stream a response using the Responses API.
 *
 * Uses the SDK's `ResponseStream` which provides event-driven callbacks
 * for text deltas and automatic accumulation of the final response.
 *
 * @param client    - An initialized OpenAI client.
 * @param config    - Request parameters.
 * @param callbacks - Optional event handlers for text deltas, events, etc.
 * @returns The accumulated final response text.
 *
 * @example
 * ```ts
 * const client = createClient();
 * const text = await streamResponse(client, {
 *   model: "gpt-4o",
 *   input: "Solve 8x + 31 = 2",
 * }, {
 *   onTextDelta: (delta) => process.stdout.write(delta),
 * });
 * ```
 */
export async function streamResponse(
  client: OpenAI,
  config: ResponseStreamConfig,
  callbacks: ResponseStreamCallbacks = {},
): Promise<string> {
  const stream = client.responses.stream({
    model: config.model,
    input: config.input,
    temperature: config.temperature,
    max_output_tokens: config.maxOutputTokens,
    instructions: config.instructions,
  });

  if (callbacks.onTextDelta) {
    stream.on("response.output_text.delta", (event) => {
      callbacks.onTextDelta!(event.delta);
    });
  }

  if (callbacks.onEvent) {
    stream.on("event", callbacks.onEvent);
  }

  try {
    const finalResponse = await stream.finalResponse();
    callbacks.onDone?.();
    return finalResponse.output_text;
  } catch (error) {
    callbacks.onError?.(error as Error);
    throw error;
  }
}

/**
 * Responses API — Non-Streaming
 *
 * Alternative to Chat Completions using the newer Responses endpoint.
 * Accepts a simple string input and returns the model's text output.
 */

import OpenAI from "openai";

export interface ResponseConfig {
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

export interface ResponseResult {
  /** The generated text content. */
  outputText: string;
  /** The response ID. */
  id: string;
  /** The model that produced the response. */
  model: string;
  /** Token usage statistics. */
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  } | null;
}

/**
 * Create a non-streaming response using the Responses API.
 *
 * The Responses API provides a simpler interface when you have a single
 * text prompt rather than a multi-turn conversation.
 *
 * @param client  - An initialized OpenAI client.
 * @param config  - Request parameters (model, input, temperature, etc.).
 * @returns The response result with generated text and metadata.
 *
 * @example
 * ```ts
 * const client = createClient();
 * const result = await createResponse(client, {
 *   model: "gpt-4o",
 *   input: "Explain the theory of relativity in simple terms.",
 *   instructions: "You are a science educator.",
 * });
 * console.log(result.outputText);
 * ```
 */
export async function createResponse(
  client: OpenAI,
  config: ResponseConfig,
): Promise<ResponseResult> {
  const response = await client.responses.create({
    model: config.model,
    input: config.input,
    temperature: config.temperature,
    max_output_tokens: config.maxOutputTokens,
    instructions: config.instructions,
  });

  return {
    outputText: response.output_text,
    id: response.id,
    model: response.model,
    usage: response.usage
      ? {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
          totalTokens: response.usage.total_tokens,
        }
      : null,
  };
}

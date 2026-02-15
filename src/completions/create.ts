/**
 * Chat Completions — Non-Streaming
 *
 * Steps 2–4 of the workflow for the Chat Completions API.
 * Constructs a request, calls the API, and returns the extracted result.
 */

import OpenAI from "openai";
import type {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessageParam,
} from "openai/resources/chat/completions";

export interface CompletionConfig {
  /** Model identifier (e.g. "gpt-4o", "gpt-4o-mini"). */
  model: string;
  /** Conversation messages. */
  messages: ChatCompletionMessageParam[];
  /** Sampling temperature (0–2). Higher values produce more random output. */
  temperature?: number;
  /** Maximum number of tokens to generate. */
  maxCompletionTokens?: number;
  /** Sequences where the model will stop generating. */
  stop?: string | string[];
  /** Nucleus sampling threshold. */
  topP?: number;
}

export interface CompletionResult {
  /** The generated text content. */
  content: string | null;
  /** Reason the model stopped generating. */
  finishReason: string | null;
  /** Token usage statistics. */
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  } | null;
  /** The underlying API request ID for debugging. */
  requestId: string | null;
}

/**
 * Create a non-streaming chat completion.
 *
 * Sends a message array to the Chat Completions endpoint and returns
 * the model's response along with usage metadata.
 *
 * @param client  - An initialized OpenAI client.
 * @param config  - Request parameters (model, messages, temperature, etc.).
 * @returns The completion result with text content and metadata.
 *
 * @example
 * ```ts
 * const client = createClient();
 * const result = await createCompletion(client, {
 *   model: "gpt-4o",
 *   messages: [
 *     { role: "system", content: "You are a helpful assistant." },
 *     { role: "user", content: "What is TypeScript?" },
 *   ],
 *   temperature: 0.7,
 * });
 * console.log(result.content);
 * ```
 */
export async function createCompletion(
  client: OpenAI,
  config: CompletionConfig,
): Promise<CompletionResult> {
  const params: ChatCompletionCreateParamsNonStreaming = {
    model: config.model,
    messages: config.messages,
    temperature: config.temperature,
    max_completion_tokens: config.maxCompletionTokens,
    stop: config.stop,
    top_p: config.topP,
  };

  const completion = await client.chat.completions.create(params);

  const choice = completion.choices[0];
  return {
    content: choice?.message?.content ?? null,
    finishReason: choice?.finish_reason ?? null,
    usage: completion.usage
      ? {
          promptTokens: completion.usage.prompt_tokens,
          completionTokens: completion.usage.completion_tokens,
          totalTokens: completion.usage.total_tokens,
        }
      : null,
    requestId: (completion as any)._request_id ?? null,
  };
}

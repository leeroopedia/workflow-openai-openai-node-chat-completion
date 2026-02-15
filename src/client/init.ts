/**
 * Client Initialization
 *
 * Step 1 of the Chat Completion workflow. Creates and configures an OpenAI
 * client instance with authentication, retry logic, and timeout settings.
 */

import OpenAI from "openai";

export interface ClientConfig {
  /** API key. Defaults to OPENAI_API_KEY environment variable. */
  apiKey?: string;
  /** Organization ID. Defaults to OPENAI_ORG_ID environment variable. */
  organization?: string | null;
  /** Project ID. Defaults to OPENAI_PROJECT_ID environment variable. */
  project?: string | null;
  /** Base URL for the API. Defaults to OPENAI_BASE_URL or https://api.openai.com/v1. */
  baseURL?: string | null;
  /** Request timeout in milliseconds. Defaults to 600000 (10 minutes). */
  timeout?: number;
  /** Maximum number of retries on transient errors. Defaults to 2. */
  maxRetries?: number;
}

/**
 * Create a configured OpenAI client instance.
 *
 * The client reads credentials from environment variables by default:
 * - OPENAI_API_KEY  (required unless passed explicitly)
 * - OPENAI_ORG_ID   (optional)
 * - OPENAI_BASE_URL (optional)
 *
 * @param config - Optional overrides for the default client settings.
 * @returns A ready-to-use OpenAI client.
 *
 * @example
 * ```ts
 * // Uses OPENAI_API_KEY from environment
 * const client = createClient();
 *
 * // Explicit configuration
 * const client = createClient({
 *   apiKey: "sk-...",
 *   timeout: 30_000,
 *   maxRetries: 3,
 * });
 * ```
 */
export function createClient(config: ClientConfig = {}): OpenAI {
  return new OpenAI({
    apiKey: config.apiKey,
    organization: config.organization,
    project: config.project,
    baseURL: config.baseURL,
    timeout: config.timeout,
    maxRetries: config.maxRetries,
  });
}

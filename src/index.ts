/**
 * OpenAI Chat Completion Workflow
 *
 * Public API surface for the workflow modules. Import from here
 * to access client initialization, completion helpers, and streaming utilities.
 */

export { createClient, type ClientConfig } from "./client/init";
export {
  createCompletion,
  type CompletionConfig,
  type CompletionResult,
} from "./completions/create";
export {
  streamCompletion,
  type StreamCallbacks,
} from "./streaming/chat_stream";
export {
  createResponse,
  type ResponseConfig,
  type ResponseResult,
} from "./responses/create";
export {
  streamResponse,
  type ResponseStreamCallbacks,
} from "./streaming/response_stream";

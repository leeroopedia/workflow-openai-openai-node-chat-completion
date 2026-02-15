# OpenAI Chat Completion Workflow

> Generate text from OpenAI models using the Chat Completions and Responses APIs, with support for both streaming and non-streaming modes.

## Overview

### What is this?

A ready-to-run TypeScript project that demonstrates how to interact with OpenAI's language models through the official Node.js SDK. It covers the full lifecycle from client initialization to response processing, supporting both the established Chat Completions API and the newer Responses API.

### Why use this?

Integrating with the OpenAI API involves several decisions: which endpoint to use, how to handle streaming vs. batch responses, how to structure multi-turn conversations, and how to configure retries and timeouts. This workflow provides clean, modular code for each of these concerns so you can start generating text without piecing together documentation examples.

### When to use this?

Use this workflow when you need to call OpenAI language models from a Node.js or TypeScript application. It applies to chatbots, content generation, question answering, code generation, and any scenario where you send a prompt and receive text back.

**Example use cases:**
- Building a conversational chatbot with multi-turn context
- Generating content (summaries, emails, marketing copy) in a backend service
- Streaming partial responses to a frontend for real-time display
- Comparing Chat Completions vs. Responses API behavior with the same prompt

---

## Quick Start

### Prerequisites

- Node.js 18+ (for native `fetch` support)
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Installation

```bash
git clone https://github.com/leeroopedia/workflow-openai-openai-node-chat-completion.git
cd workflow-openai-openai-node-chat-completion
npm install
```

### Set your API key

```bash
export OPENAI_API_KEY="sk-your-api-key-here"
```

### Basic Usage

```bash
# Non-streaming chat completion (simplest)
npx ts-node scripts/run.ts

# Streaming mode — see tokens arrive in real time
npx ts-node scripts/run.ts --stream

# Use the Responses API instead
npx ts-node scripts/run.ts --api responses

# Custom prompt and model
npx ts-node scripts/run.ts --prompt "What is TypeScript?" --model gpt-4o-mini
```

---

## Project Structure

```
workflow-openai-openai-node-chat-completion/
├── README.md
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── config/
│   └── default.json              # Default model, temperature, and token settings
├── src/
│   ├── index.ts                  # Public API — re-exports all modules
│   ├── client/
│   │   └── init.ts               # Step 1: OpenAI client initialization
│   ├── completions/
│   │   └── create.ts             # Steps 2-4: Chat Completions (non-streaming)
│   ├── responses/
│   │   └── create.ts             # Steps 2-4: Responses API (non-streaming)
│   └── streaming/
│       ├── chat_stream.ts        # Steps 2-4: Chat Completions (streaming)
│       └── response_stream.ts    # Steps 2-4: Responses API (streaming)
├── scripts/
│   └── run.ts                    # CLI entry point with --help
└── examples/
    ├── basic_completion.ts       # Minimal non-streaming example
    ├── streaming_completion.ts   # Streaming with event callbacks
    ├── responses_api.ts          # Responses API (streaming + non-streaming)
    └── multi_turn_conversation.ts # Multi-turn conversation with context
```

**Why this structure?** The workflow has four distinct steps (client init, request construction, API invocation, response processing), and two API surfaces (Chat Completions and Responses) each with two modes (streaming and non-streaming). Grouping by API surface and mode keeps each file focused on one concern while making it straightforward to import only what you need.

---

## Configuration

Default settings live in `config/default.json` and can be overridden via CLI flags.

### Key Parameters

| Parameter | CLI Flag | Description | Default |
|-----------|----------|-------------|---------|
| `model` | `--model` | OpenAI model identifier | `gpt-4o` |
| `temperature` | `--temperature` | Sampling randomness (0–2) | `0.7` |
| `max_completion_tokens` | `--max-tokens` | Maximum tokens to generate | `1024` |
| `system_prompt` | `--system` | System-level instructions | `You are a helpful assistant.` |
| `api` | `--api` | Which API to use: `chat_completions` or `responses` | `chat_completions` |

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | Your OpenAI API key |
| `OPENAI_ORG_ID` | No | Organization ID for org-scoped requests |
| `OPENAI_PROJECT_ID` | No | Project ID |
| `OPENAI_BASE_URL` | No | Custom base URL (for proxies or Azure) |

---

## Detailed Usage

### Step-by-Step Guide

The workflow follows four steps, matching the OpenAI SDK's request lifecycle:

**1. Client Initialization** (`src/client/init.ts`)

```ts
import { createClient } from "./src/client/init";

const client = createClient();
// or with explicit config:
const client = createClient({ apiKey: "sk-...", timeout: 30_000 });
```

**2–4. Request, Invocation, and Response** (`src/completions/create.ts`)

```ts
import { createCompletion } from "./src/completions/create";

const result = await createCompletion(client, {
  model: "gpt-4o",
  messages: [
    { role: "system", content: "You are a helpful assistant." },
    { role: "user", content: "Explain closures in JavaScript." },
  ],
  temperature: 0.7,
  maxCompletionTokens: 512,
});

console.log(result.content);       // Generated text
console.log(result.finishReason);   // "stop", "length", etc.
console.log(result.usage);          // { promptTokens, completionTokens, totalTokens }
```

**Streaming mode** (`src/streaming/chat_stream.ts`)

```ts
import { streamCompletion } from "./src/streaming/chat_stream";

const text = await streamCompletion(client, {
  model: "gpt-4o",
  messages: [{ role: "user", content: "Tell me a story." }],
}, {
  onContentDelta: (delta) => process.stdout.write(delta),
  onDone: () => console.log("\n--- Done ---"),
});
```

**Responses API** (`src/responses/create.ts`)

```ts
import { createResponse } from "./src/responses/create";

const result = await createResponse(client, {
  model: "gpt-4o",
  input: "Solve: 2x + 5 = 11",
  instructions: "Show your work step by step.",
});
console.log(result.outputText);
```

### Running Examples

```bash
npx ts-node examples/basic_completion.ts
npx ts-node examples/streaming_completion.ts
npx ts-node examples/responses_api.ts
npx ts-node examples/multi_turn_conversation.ts
```

### Advanced Options

```bash
# Full CLI help
npx ts-node scripts/run.ts --help

# Low temperature for deterministic output
npx ts-node scripts/run.ts --temperature 0.0 --prompt "What is 2+2?"

# Increase token limit for longer responses
npx ts-node scripts/run.ts --max-tokens 4096 --prompt "Write a short essay on AI safety."
```

---

## Development

### Type Checking

```bash
npx tsc --noEmit
```

### Building

```bash
npm run build
```

### Using as a Library

The `src/index.ts` barrel export lets you import any function:

```ts
import {
  createClient,
  createCompletion,
  streamCompletion,
  createResponse,
  streamResponse,
} from "./src";
```

---

## References

- [OpenAI Node.js SDK](https://github.com/openai/openai-node) — The official SDK this workflow builds on
- [Chat Completions API Reference](https://platform.openai.com/docs/api-reference/chat) — Endpoint documentation
- [Responses API Guide](https://platform.openai.com/docs/guides/responses-vs-chat-completions) — Newer alternative to Chat Completions
- [Text Generation Guide](https://platform.openai.com/docs/guides/text-generation) — Conceptual overview

---

## License

MIT

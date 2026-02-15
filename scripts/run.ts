#!/usr/bin/env ts-node
/**
 * Main entry point for the Chat Completion workflow.
 *
 * Usage:
 *   npx ts-node scripts/run.ts                           # Non-streaming chat completion
 *   npx ts-node scripts/run.ts --stream                  # Streaming chat completion
 *   npx ts-node scripts/run.ts --api responses           # Non-streaming Responses API
 *   npx ts-node scripts/run.ts --api responses --stream  # Streaming Responses API
 *   npx ts-node scripts/run.ts --prompt "Your question"  # Custom prompt
 *   npx ts-node scripts/run.ts --model gpt-4o-mini       # Specific model
 *   npx ts-node scripts/run.ts --help                    # Show help
 */

import { createClient } from "../src/client/init";
import { createCompletion } from "../src/completions/create";
import { createResponse } from "../src/responses/create";
import { streamCompletion } from "../src/streaming/chat_stream";
import { streamResponse } from "../src/streaming/response_stream";
import * as fs from "fs";
import * as path from "path";

interface CliArgs {
  model: string;
  prompt: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  stream: boolean;
  api: "chat_completions" | "responses";
}

function parseArgs(): CliArgs {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h")) {
    console.log(`
OpenAI Chat Completion Workflow

Usage:
  npx ts-node scripts/run.ts [options]

Options:
  --model <model>        Model to use (default: from config or gpt-4o)
  --prompt <text>        User prompt (default: "Explain how async/await works in JavaScript")
  --system <text>        System prompt (default: from config)
  --temperature <num>    Sampling temperature 0-2 (default: from config or 0.7)
  --max-tokens <num>     Maximum tokens to generate (default: from config or 1024)
  --stream               Enable streaming mode
  --api <type>           API to use: chat_completions or responses (default: chat_completions)
  --help, -h             Show this help message

Environment:
  OPENAI_API_KEY         Required. Your OpenAI API key.

Examples:
  npx ts-node scripts/run.ts --prompt "What is TypeScript?"
  npx ts-node scripts/run.ts --stream --model gpt-4o-mini
  npx ts-node scripts/run.ts --api responses --prompt "Solve 2x + 5 = 11"
`);
    process.exit(0);
  }

  // Load config defaults
  let config: Record<string, any> = {};
  const configPath = path.join(__dirname, "..", "config", "default.json");
  try {
    config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
  } catch {
    // Config file is optional; use hardcoded defaults
  }

  function getArg(flag: string): string | undefined {
    const idx = args.indexOf(flag);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : undefined;
  }

  return {
    model: getArg("--model") ?? config.model ?? "gpt-4o",
    prompt:
      getArg("--prompt") ??
      "Explain how async/await works in JavaScript in three sentences.",
    systemPrompt:
      getArg("--system") ??
      config.system_prompt ??
      "You are a helpful assistant.",
    temperature: parseFloat(
      getArg("--temperature") ?? String(config.temperature ?? 0.7),
    ),
    maxTokens: parseInt(
      getArg("--max-tokens") ?? String(config.max_completion_tokens ?? 1024),
      10,
    ),
    stream: args.includes("--stream"),
    api:
      (getArg("--api") as "chat_completions" | "responses") ??
      config.api ??
      "chat_completions",
  };
}

async function main(): Promise<void> {
  const args = parseArgs();

  console.log(`--- OpenAI Chat Completion Workflow ---`);
  console.log(`API:         ${args.api}`);
  console.log(`Model:       ${args.model}`);
  console.log(`Streaming:   ${args.stream}`);
  console.log(`Temperature: ${args.temperature}`);
  console.log(`Max tokens:  ${args.maxTokens}`);
  console.log(`Prompt:      "${args.prompt}"`);
  console.log();

  // Step 1: Client initialization
  const client = createClient();

  if (args.api === "responses") {
    if (args.stream) {
      // Responses API — Streaming
      console.log("[Streaming Response]");
      const text = await streamResponse(
        client,
        {
          model: args.model,
          input: args.prompt,
          temperature: args.temperature,
          maxOutputTokens: args.maxTokens,
          instructions: args.systemPrompt,
        },
        {
          onTextDelta: (delta) => process.stdout.write(delta),
          onDone: () => console.log("\n"),
        },
      );
      console.log(`[Complete — ${text.length} characters]`);
    } else {
      // Responses API — Non-streaming
      const result = await createResponse(client, {
        model: args.model,
        input: args.prompt,
        temperature: args.temperature,
        maxOutputTokens: args.maxTokens,
        instructions: args.systemPrompt,
      });
      console.log("[Response]");
      console.log(result.outputText);
      console.log();
      if (result.usage) {
        console.log(
          `[Tokens — input: ${result.usage.inputTokens}, output: ${result.usage.outputTokens}, total: ${result.usage.totalTokens}]`,
        );
      }
    }
  } else {
    const messages = [
      { role: "system" as const, content: args.systemPrompt },
      { role: "user" as const, content: args.prompt },
    ];

    if (args.stream) {
      // Chat Completions — Streaming
      console.log("[Streaming Completion]");
      const text = await streamCompletion(
        client,
        {
          model: args.model,
          messages,
          temperature: args.temperature,
          maxCompletionTokens: args.maxTokens,
        },
        {
          onContentDelta: (delta) => process.stdout.write(delta),
          onDone: () => console.log("\n"),
        },
      );
      console.log(`[Complete — ${text.length} characters]`);
    } else {
      // Chat Completions — Non-streaming
      const result = await createCompletion(client, {
        model: args.model,
        messages,
        temperature: args.temperature,
        maxCompletionTokens: args.maxTokens,
      });
      console.log("[Completion]");
      console.log(result.content);
      console.log();
      console.log(`[Finish reason: ${result.finishReason}]`);
      if (result.usage) {
        console.log(
          `[Tokens — prompt: ${result.usage.promptTokens}, completion: ${result.usage.completionTokens}, total: ${result.usage.totalTokens}]`,
        );
      }
    }
  }
}

main().catch((error) => {
  console.error("Error:", error.message ?? error);
  process.exit(1);
});

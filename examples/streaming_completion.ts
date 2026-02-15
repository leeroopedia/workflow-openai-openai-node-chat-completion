#!/usr/bin/env ts-node
/**
 * Streaming Chat Completion Example
 *
 * Demonstrates real-time streaming of chat completions using the high-level
 * stream helper with event callbacks.
 *
 * Usage:
 *   npx ts-node examples/streaming_completion.ts
 */

import { createClient } from "../src/client/init";
import { streamCompletion } from "../src/streaming/chat_stream";

async function main(): Promise<void> {
  const client = createClient();

  console.log("Streaming response:\n");

  const fullText = await streamCompletion(
    client,
    {
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are a concise technical writer." },
        {
          role: "user",
          content:
            "Explain the difference between concurrency and parallelism.",
        },
      ],
      temperature: 0.5,
    },
    {
      onContentDelta: (delta) => process.stdout.write(delta),
      onDone: () => console.log("\n\n--- Stream complete ---"),
    },
  );

  console.log(`Total characters: ${fullText.length}`);
}

main().catch(console.error);

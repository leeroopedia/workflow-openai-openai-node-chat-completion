#!/usr/bin/env ts-node
/**
 * Responses API Example
 *
 * Demonstrates both non-streaming and streaming usage of the Responses API,
 * which provides a simpler interface for single-turn text generation.
 *
 * Usage:
 *   npx ts-node examples/responses_api.ts
 */

import { createClient } from "../src/client/init";
import { createResponse } from "../src/responses/create";
import { streamResponse } from "../src/streaming/response_stream";

async function main(): Promise<void> {
  const client = createClient();

  // --- Non-streaming ---
  console.log("=== Non-Streaming Response ===\n");
  const result = await createResponse(client, {
    model: "gpt-4o",
    input: "What are the three laws of thermodynamics?",
    instructions: "Explain each law in one sentence.",
  });

  console.log(result.outputText);
  console.log(`\nModel: ${result.model}`);
  if (result.usage) {
    console.log(
      `Tokens: ${result.usage.inputTokens} in / ${result.usage.outputTokens} out`,
    );
  }

  // --- Streaming ---
  console.log("\n=== Streaming Response ===\n");
  await streamResponse(
    client,
    {
      model: "gpt-4o",
      input: "Solve the equation: 3x + 7 = 22",
    },
    {
      onTextDelta: (delta) => process.stdout.write(delta),
      onDone: () => console.log("\n\n--- Stream complete ---"),
    },
  );
}

main().catch(console.error);

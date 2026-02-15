#!/usr/bin/env ts-node
/**
 * Basic Chat Completion Example
 *
 * Demonstrates the simplest usage: send a single message and print the response.
 *
 * Usage:
 *   npx ts-node examples/basic_completion.ts
 */

import { createClient } from "../src/client/init";
import { createCompletion } from "../src/completions/create";

async function main(): Promise<void> {
  const client = createClient();

  const result = await createCompletion(client, {
    model: "gpt-4o",
    messages: [{ role: "user", content: "Say this is a test" }],
  });

  console.log("Response:", result.content);
  console.log("Finish reason:", result.finishReason);
  if (result.usage) {
    console.log("Tokens used:", result.usage.totalTokens);
  }
}

main().catch(console.error);

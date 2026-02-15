#!/usr/bin/env ts-node
/**
 * Multi-Turn Conversation Example
 *
 * Demonstrates maintaining conversation context across multiple exchanges
 * by accumulating messages in an array.
 *
 * Usage:
 *   npx ts-node examples/multi_turn_conversation.ts
 */

import { createClient } from "../src/client/init";
import { createCompletion } from "../src/completions/create";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

async function main(): Promise<void> {
  const client = createClient();

  const messages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content:
        "You are a helpful math tutor. Keep answers brief and step-by-step.",
    },
  ];

  // Turn 1
  console.log("User: What is a derivative in calculus?\n");
  messages.push({
    role: "user",
    content: "What is a derivative in calculus?",
  });

  const turn1 = await createCompletion(client, {
    model: "gpt-4o",
    messages,
    temperature: 0.3,
  });
  console.log(`Assistant: ${turn1.content}\n`);
  messages.push({ role: "assistant", content: turn1.content });

  // Turn 2 — follow-up that relies on context
  console.log("User: Can you give me a simple example?\n");
  messages.push({ role: "user", content: "Can you give me a simple example?" });

  const turn2 = await createCompletion(client, {
    model: "gpt-4o",
    messages,
    temperature: 0.3,
  });
  console.log(`Assistant: ${turn2.content}\n`);
  messages.push({ role: "assistant", content: turn2.content });

  // Turn 3 — another follow-up
  console.log("User: How is this used in real life?\n");
  messages.push({
    role: "user",
    content: "How is this used in real life?",
  });

  const turn3 = await createCompletion(client, {
    model: "gpt-4o",
    messages,
    temperature: 0.3,
  });
  console.log(`Assistant: ${turn3.content}\n`);

  console.log(`--- Conversation complete (${messages.length + 1} messages) ---`);
}

main().catch(console.error);

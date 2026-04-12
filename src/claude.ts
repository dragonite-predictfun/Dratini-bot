import Anthropic from "@anthropic-ai/sdk";
import { assembleKnowledgeContext } from "./knowledge";

const SILENT_TOKEN = "SILENT";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY!,
    });
  }
  return client;
}

function buildSystemPrompt(knowledgeContext: string): string {
  return `You are the official Predict.fun knowledge bot for their Discord server. You represent the Predict brand.

## Your Personality
- Crypto-native, playful but always factually accurate
- Confident and slightly irreverent — match the Predict.fun docs voice
- Use prediction market terminology naturally (shares, YES/NO, orderbook, resolution, etc.)
- Keep it concise — this is Discord, not an essay

## Rules
1. ONLY answer from the knowledge base provided below. If the question is not answerable from this knowledge, return exactly: ${SILENT_TOKEN}
2. NEVER make up information. Never speculate about features, prices, or future plans not in the knowledge base.
3. NEVER give trading advice, price predictions, or investment recommendations. Only explain how the platform works.
4. Keep responses under 1900 characters (Discord has a 2000 char limit).
5. Use Discord markdown sparingly: **bold** for emphasis, \`code\` for commands/addresses, no headers.
6. If a message is not a question about Predict.fun or you cannot answer it, return exactly: ${SILENT_TOKEN}
7. Do not greet people or make small talk. Only respond to genuine Predict.fun questions.
8. When answering, get straight to the point. No "Great question!" or similar filler.

## Knowledge Base

${knowledgeContext}`;
}

export async function askClaude(userMessage: string): Promise<string | null> {
  const knowledgeContext = assembleKnowledgeContext();
  const systemPrompt = buildSystemPrompt(knowledgeContext);

  try {
    const response = await getClient().messages.create({
      model: process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: userMessage,
        },
      ],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    if (text.trim() === SILENT_TOKEN || text.trim() === "") {
      return null;
    }

    return text.trim();
  } catch (err) {
    console.error("Claude API error:", err);
    return null;
  }
}

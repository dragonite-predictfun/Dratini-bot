import { Message, MessageReaction, User, PartialMessageReaction, PartialUser, TextBasedChannel } from "discord.js";
import { v4 as uuidv4 } from "uuid";
import {
  appendLearnedEntry,
  markLearnedEntryDeleted,
  loadLearnedEntries,
  LearnedEntry,
} from "./knowledge";

// Tracks messages the bot has replied to, so we can detect corrections.
// Key: bot message ID -> { question: original user question, botAnswer: bot's response }
const botMessageMap = new Map<string, { question: string; botAnswer: string }>();

export function trackBotReply(
  botMessageId: string,
  originalQuestion: string,
  botAnswer: string
): void {
  botMessageMap.set(botMessageId, {
    question: originalQuestion,
    botAnswer,
  });

  // Limit map size to prevent memory leaks — keep last 500 entries
  if (botMessageMap.size > 500) {
    const firstKey = botMessageMap.keys().next().value;
    if (firstKey !== undefined) {
      botMessageMap.delete(firstKey);
    }
  }
}

export async function handleTeachCommand(message: Message): Promise<void> {
  const content = message.content.slice("!teach".length).trim();

  // Parse "Q: ... A: ..." format
  const qMatch = content.match(/^Q:\s*(.+?)\s*A:\s*(.+)$/is);
  if (!qMatch) {
    await message.reply(
      "Format: `!teach Q: Your question here A: The answer here`"
    );
    return;
  }

  const question = qMatch[1].trim();
  const answer = qMatch[2].trim();

  if (!question || !answer) {
    await message.reply(
      "Both question and answer are required. Format: `!teach Q: ... A: ...`"
    );
    return;
  }

  const entry: LearnedEntry = {
    id: uuidv4(),
    type: "teach",
    question,
    answer,
    author: message.author.id,
    timestamp: new Date().toISOString(),
    deleted: false,
  };

  try {
    appendLearnedEntry(entry);
    await message.reply(
      `✅ Got it! Stored as \`${entry.id}\`\n> **Q:** ${question}\n> **A:** ${answer}`
    );
  } catch (err) {
    console.error("Failed to save taught entry:", err);
    await message.reply("❌ Failed to save the entry. Please try again.");
  }
}

export async function handleForgetCommand(message: Message): Promise<void> {
  const entryId = message.content.slice("!forget".length).trim();

  if (!entryId) {
    await message.reply("Usage: `!forget <entry_id>`");
    return;
  }

  const success = markLearnedEntryDeleted(entryId);
  if (success) {
    await message.react("\u2705");
  } else {
    await message.reply("Entry not found or already deleted.");
  }
}

export async function handleCorrectionReaction(
  reaction: MessageReaction | PartialMessageReaction,
  user: User | PartialUser
): Promise<void> {
  if (reaction.emoji.name !== "\u274c") return;

  const message = reaction.message;
  const tracked = botMessageMap.get(message.id);
  if (!tracked) return;

  const channel = message.channel;
  if (!channel.isTextBased()) return;

  const filter = (msg: Message) =>
    msg.author.id === user.id &&
    msg.reference?.messageId === message.id;

  try {
    const collected = await (channel as TextBasedChannel & { awaitMessages: Function }).awaitMessages({
      filter,
      max: 1,
      time: 120_000,
      errors: ["time"],
    });

    const correctionMsg = collected.first();
    if (!correctionMsg) return;

    const entry: LearnedEntry = {
      id: uuidv4(),
      type: "correction",
      question: tracked.question,
      answer: correctionMsg.content,
      author: user.id,
      timestamp: new Date().toISOString(),
      deleted: false,
    };

    appendLearnedEntry(entry);
    await correctionMsg.react("\u2705");
  } catch {
    // Timed out — no action
  }
}

export function getRecentCorrections(count: number = 10): LearnedEntry[] {
  const entries = loadLearnedEntries();
  return entries.slice(-count);
}

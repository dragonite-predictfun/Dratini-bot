import { Message } from "discord.js";
import { loadKnowledgeBase, loadLearnedEntries, loadUnansweredEntries } from "./knowledge";
import { getFeedbackCount } from "./feedback";
import { getRecentCorrections } from "./learning";
import { getAllowedChannels, addAllowedChannel, removeAllowedChannel } from "./config";

const startTime = Date.now();

export async function handleStatusCommand(message: Message): Promise<void> {
  const knowledgeSize = loadKnowledgeBase().length;
  const learnedCount = loadLearnedEntries().length;
  const unansweredCount = loadUnansweredEntries().length;
  const feedback = getFeedbackCount();
  const uptimeMs = Date.now() - startTime;
  const uptimeHours = Math.floor(uptimeMs / (1000 * 60 * 60));
  const uptimeMinutes = Math.floor((uptimeMs % (1000 * 60 * 60)) / (1000 * 60));
  const model = process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514";
  const allowedChannels = getAllowedChannels();
  const channelStr =
    allowedChannels.length === 0
      ? "all channels"
      : allowedChannels.map((id) => `<#${id}>`).join(", ");

  const status = [
    "**Predict Bot Status**",
    `Knowledge base: ${(knowledgeSize / 1024).toFixed(1)} KB`,
    `Learned entries: ${learnedCount}`,
    `Unanswered logged: ${unansweredCount}`,
    `Feedback: ${feedback.positive} 👍 / ${feedback.negative} 👎`,
    `Uptime: ${uptimeHours}h ${uptimeMinutes}m`,
    `Model: \`${model}\``,
    `Listening in: ${channelStr}`,
  ].join("\n");

  await message.reply(status);
}

export async function handleCorrectionsCommand(
  message: Message
): Promise<void> {
  const recent = getRecentCorrections(10);

  if (recent.length === 0) {
    await message.reply("No learned entries yet.");
    return;
  }

  const lines = recent.map(
    (entry, i) =>
      `**${i + 1}.** [${entry.type}] \`${entry.id.slice(0, 8)}\`\n` +
      `Q: ${entry.question}\n` +
      `A: ${entry.answer}`
  );

  let response = "**Recent Learned Entries:**\n\n" + lines.join("\n\n");
  if (response.length > 1900) response = response.slice(0, 1897) + "...";

  await message.reply(response);
}

export async function handleUnansweredCommand(message: Message): Promise<void> {
  const entries = loadUnansweredEntries();

  if (entries.length === 0) {
    await message.reply("No unanswered questions logged yet. 🎉");
    return;
  }

  // Show the 10 most recent
  const recent = entries.slice(-10).reverse();
  const lines = recent.map((entry, i) => {
    const ago = formatAgo(entry.timestamp);
    return `**${i + 1}.** [<#${entry.channelId}>] ${ago}\n> ${entry.question}`;
  });

  let response = "**Unanswered Questions (most recent 10):**\n\nUse `!teach Q: ... A: ...` to address these.\n\n" + lines.join("\n\n");
  if (response.length > 1900) response = response.slice(0, 1897) + "...";

  await message.reply(response);
}

export async function handleAllowChannelCommand(message: Message): Promise<void> {
  const added = addAllowedChannel(message.channelId);
  if (added) {
    await message.reply(`✅ This channel (<#${message.channelId}>) is now on the allowlist. I'll listen here passively.`);
  } else {
    await message.reply(`This channel is already on the allowlist.`);
  }
}

export async function handleDenyChannelCommand(message: Message): Promise<void> {
  const removed = removeAllowedChannel(message.channelId);
  if (removed) {
    await message.reply(`✅ Removed <#${message.channelId}> from the allowlist. I'll no longer listen here passively.`);
  } else {
    const allowed = getAllowedChannels();
    if (allowed.length === 0) {
      await message.reply(`The allowlist is empty — I'm currently listening in all channels. Use \`!allowchannel\` in the channels you want first, then I'll restrict to those.`);
    } else {
      await message.reply(`This channel isn't on the allowlist.`);
    }
  }
}

function formatAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

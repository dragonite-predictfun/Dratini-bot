import { Message } from "discord.js";
import { loadKnowledgeBase, loadLearnedEntries } from "./knowledge";
import { getFeedbackCount } from "./feedback";
import { getRecentCorrections } from "./learning";

const startTime = Date.now();

export async function handleStatusCommand(message: Message): Promise<void> {
  const knowledgeSize = loadKnowledgeBase().length;
  const learnedCount = loadLearnedEntries().length;
  const feedback = getFeedbackCount();
  const uptimeMs = Date.now() - startTime;
  const uptimeHours = Math.floor(uptimeMs / (1000 * 60 * 60));
  const uptimeMinutes = Math.floor((uptimeMs % (1000 * 60 * 60)) / (1000 * 60));
  const model = process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514";

  const status = [
    "**Predict Bot Status**",
    `Knowledge base: ${(knowledgeSize / 1024).toFixed(1)} KB`,
    `Learned entries: ${learnedCount}`,
    `Feedback: ${feedback.positive} \ud83d\udc4d / ${feedback.negative} \ud83d\udc4e`,
    `Uptime: ${uptimeHours}h ${uptimeMinutes}m`,
    `Model: \`${model}\``,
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
  if (response.length > 1900) {
    response = response.slice(0, 1897) + "...";
  }

  await message.reply(response);
}

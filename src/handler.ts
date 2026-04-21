import { Client, Message } from "discord.js";
import { askClaude } from "./claude";
import { trackBotReply } from "./learning";
import { handleTeachCommand, handleForgetCommand } from "./learning";
import {
  handleStatusCommand,
  handleCorrectionsCommand,
  handleUnansweredCommand,
  handleAllowChannelCommand,
  handleDenyChannelCommand,
} from "./admin";
import { getHistory, appendTurn, hasActiveContext } from "./conversation";
import { isChannelAllowed } from "./config";
import { appendUnansweredEntry } from "./knowledge";

const channelCooldowns = new Map<string, number>();
const PASSIVE_COOLDOWN_MS = 30_000;

// --- Owner gate ---

function isAdmin(message: Message): boolean {
  if (!message.guild) return false;
  // Server owner always has access
  if (message.guild.ownerId === message.author.id) return true;
  // Any member with Administrator permission
  const member = message.guild.members.cache.get(message.author.id);
  return member?.permissions.has("Administrator") ?? false;
}

async function rejectUnauthorized(message: Message): Promise<void> {
  await message.reply("🔒 That command is restricted to server admins.");
}

// --- Noise filter ---

/**
 * Lightweight pre-filter to skip obvious noise before hitting the Claude API.
 * If the channel has active conversation context, the bar is much lower so
 * short follow-ups ("what about fees?", "and with referral?") pass through.
 */
function worthConsidering(text: string, hasContext: boolean): boolean {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter((w) => w.length > 0);

  // With active conversation context — only reject empty/pure-emoji
  if (hasContext) {
    if (words.length === 0) return false;
    if (/^[\s\p{Emoji}]+$/u.test(trimmed)) return false;
    return true;
  }

  // No context — stricter filter
  if (words.length < 3) return false;
  if (/^[\s\p{Emoji}\p{Symbol}\p{Punctuation}]+$/u.test(trimmed)) return false;

  const socialNoise = new Set([
    "lol", "lmao", "lmfao", "haha", "hehe", "nice", "same", "gg",
    "gm", "gn", "ok", "okay", "yes", "no", "yep", "nope", "maybe",
    "idk", "fr", "true", "based", "facts", "bruh", "bro", "omg",
    "wow", "thanks", "thx", "ty", "np", "welcome", "sup", "hey",
    "hi", "hello", "yo", "wagmi", "ngmi", "wen", "ser", "anon",
  ]);
  if (
    words.length <= 4 &&
    words.every((w) => socialNoise.has(w.toLowerCase().replace(/[^a-z]/g, "")))
  ) {
    return false;
  }

  return true;
}

function isOnCooldown(channelId: string): boolean {
  const last = channelCooldowns.get(channelId);
  if (!last) return false;
  return Date.now() - last < PASSIVE_COOLDOWN_MS;
}

function setCooldown(channelId: string): void {
  channelCooldowns.set(channelId, Date.now());
}

// --- Main handler ---

export async function handleMessage(
  message: Message,
  client: Client
): Promise<void> {
  if (message.author.bot) return;

  const content = message.content.trim();
  if (!content) return;

  // --- Owner-only commands ---
  if (content.startsWith("!teach")) {
    if (!isAdmin(message)) { await rejectUnauthorized(message); return; }
    await handleTeachCommand(message);
    return;
  }
  if (content.startsWith("!forget")) {
    if (!isAdmin(message)) { await rejectUnauthorized(message); return; }
    await handleForgetCommand(message);
    return;
  }
  if (content === "!corrections") {
    if (!isAdmin(message)) { await rejectUnauthorized(message); return; }
    await handleCorrectionsCommand(message);
    return;
  }
  if (content === "!unanswered") {
    if (!isAdmin(message)) { await rejectUnauthorized(message); return; }
    await handleUnansweredCommand(message);
    return;
  }
  if (content === "!allowchannel") {
    if (!isAdmin(message)) { await rejectUnauthorized(message); return; }
    await handleAllowChannelCommand(message);
    return;
  }
  if (content === "!denychannel") {
    if (!isAdmin(message)) { await rejectUnauthorized(message); return; }
    await handleDenyChannelCommand(message);
    return;
  }

  // --- Public commands ---
  if (content === "!status") {
    await handleStatusCommand(message);
    return;
  }

  // --- Resolve clean content (strip mention if present) ---
  const isMentioned = message.mentions.has(client.user!);
  const cleanContent = isMentioned
    ? content.replace(new RegExp(`<@!?${client.user!.id}>`, "g"), "").trim()
    : content;

  if (!cleanContent) return;

  // --- Direct mention — always respond regardless of channel/cooldown ---
  if (isMentioned) {
    const history = getHistory(message.channelId);
    const response = await askClaude(cleanContent, history);

    if (response) {
      const sent = await message.reply(response);
      trackBotReply(sent.id, cleanContent, response);
      // Commit both turns to memory only on successful reply
      appendTurn(message.channelId, "user", cleanContent);
      appendTurn(message.channelId, "assistant", response);
    } else {
      // Can't answer — acknowledge + log silently
      await message.reply(
        "Not sure about that one — I've logged it for review. A mod will follow up if needed."
      );
      appendUnansweredEntry({
        question: cleanContent,
        channelId: message.channelId,
        authorId: message.author.id,
        timestamp: new Date().toISOString(),
      });
    }
    return;
  }

  // --- Passive listening ---
  if (!isChannelAllowed(message.channelId)) return;
  if (isOnCooldown(message.channelId)) return;

  const activeContext = hasActiveContext(message.channelId);
  if (!worthConsidering(content, activeContext)) return;

  const history = getHistory(message.channelId);
  const response = await askClaude(cleanContent, history);

  if (response) {
    const sent = await message.reply(response);
    trackBotReply(sent.id, cleanContent, response);
    // Commit both turns only on successful reply
    appendTurn(message.channelId, "user", cleanContent);
    appendTurn(message.channelId, "assistant", response);
    setCooldown(message.channelId);
  } else {
    // Stay silent in passive mode, but log it
    appendUnansweredEntry({
      question: cleanContent,
      channelId: message.channelId,
      authorId: message.author.id,
      timestamp: new Date().toISOString(),
    });
  }
}

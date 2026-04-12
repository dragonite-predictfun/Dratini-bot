import { Client, Message } from "discord.js";
import { askClaude } from "./claude";
import { trackBotReply } from "./learning";
import {
  handleTeachCommand,
  handleForgetCommand,
} from "./learning";
import { handleStatusCommand, handleCorrectionsCommand } from "./admin";

const PREDICT_KEYWORDS = [
  "predict",
  "predict.fun",
  "orderbook",
  "order book",
  "limit order",
  "market order",
  "predict points",
  "pp",
  "yield",
  "bond market",
  "uma",
  "resolution",
  "usdt",
  "deposit",
  "withdraw",
  "withdrawal",
  "shares",
  "taker fee",
  "maker fee",
  "referral",
  "invite",
  "smart wallet",
  "privy",
  "zerodev",
  "venus",
  "bnb chain",
  "settlement",
  "merge",
  "split",
  "convert",
  "mfa",
  "passkey",
  "redeem",
  "payout",
  "boosted",
  "leaderboard",
];

const channelCooldowns = new Map<string, number>();
const PASSIVE_COOLDOWN_MS = 30_000;

function containsPredictKeyword(text: string): boolean {
  const lower = text.toLowerCase();
  return PREDICT_KEYWORDS.some((kw) => lower.includes(kw));
}

function isOnCooldown(channelId: string): boolean {
  const lastResponse = channelCooldowns.get(channelId);
  if (!lastResponse) return false;
  return Date.now() - lastResponse < PASSIVE_COOLDOWN_MS;
}

function setCooldown(channelId: string): void {
  channelCooldowns.set(channelId, Date.now());
}

export async function handleMessage(
  message: Message,
  client: Client
): Promise<void> {
  if (message.author.bot) return;

  const content = message.content.trim();
  if (!content) return;

  if (content.startsWith("!teach")) {
    await handleTeachCommand(message);
    return;
  }
  if (content.startsWith("!forget")) {
    await handleForgetCommand(message);
    return;
  }
  if (content === "!status") {
    await handleStatusCommand(message);
    return;
  }
  if (content === "!corrections") {
    await handleCorrectionsCommand(message);
    return;
  }

  const isMentioned = message.mentions.has(client.user!);

  const cleanContent = isMentioned
    ? content.replace(new RegExp(`<@!?${client.user!.id}>`, "g"), "").trim()
    : content;

  if (!cleanContent) return;

  if (isMentioned) {
    const response = await askClaude(cleanContent);
    if (response) {
      const sent = await message.reply(response);
      trackBotReply(sent.id, cleanContent, response);
    }
    return;
  }

  if (!containsPredictKeyword(content)) return;
  if (isOnCooldown(message.channelId)) return;

  const response = await askClaude(cleanContent);
  if (response) {
    const sent = await message.reply(response);
    trackBotReply(sent.id, cleanContent, response);
    setCooldown(message.channelId);
  }
}

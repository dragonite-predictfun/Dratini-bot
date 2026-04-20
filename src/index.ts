import * as dotenv from "dotenv";
dotenv.config({ override: true });
import {
  Client,
  GatewayIntentBits,
  Partials,
  MessageReaction,
  User,
  PartialMessageReaction,
  PartialUser,
  Events,
} from "discord.js";
import { handleMessage } from "./handler";
import { handleCorrectionReaction } from "./learning";
import { logFeedback } from "./feedback";

if (!process.env.DISCORD_BOT_TOKEN) {
  console.error("Missing DISCORD_BOT_TOKEN in .env");
  process.exit(1);
}
if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Missing ANTHROPIC_API_KEY in .env");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Reaction, Partials.User],
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Predict Bot is online as ${readyClient.user.tag}`);
  console.log(`Model: ${process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514"}`);
  console.log(`Servers: ${readyClient.guilds.cache.size}`);
});

client.on(Events.MessageCreate, async (message) => {
  try {
    await handleMessage(message, client);
  } catch (err) {
    console.error("Error handling message:", err);
  }
});

client.on(
  Events.MessageReactionAdd,
  async (
    reaction: MessageReaction | PartialMessageReaction,
    user: User | PartialUser
  ) => {
    try {
      if (user.bot) return;

      if (reaction.partial) {
        try {
          await reaction.fetch();
        } catch {
          return;
        }
      }

      if (reaction.message.author?.id !== client.user?.id) return;

      const emoji = reaction.emoji.name;

      if (emoji === "\u274c") {
        await handleCorrectionReaction(reaction, user);
      }

      if (emoji === "\ud83d\udc4d" || emoji === "\u2705" || emoji === "\u274c") {
        let question = "unknown";
        if (reaction.message.reference?.messageId) {
          try {
            const channel = reaction.message.channel;
            if (channel.isTextBased()) {
              const originalMsg = await channel.messages.fetch(
                reaction.message.reference.messageId
              );
              question = originalMsg.content;
            }
          } catch {
            // Couldn't fetch original message
          }
        }

        logFeedback({
          messageId: reaction.message.id,
          question,
          answer: reaction.message.content || "",
          signal: emoji === "\u274c" ? "negative" : "positive",
          reactor: user.id,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error("Error handling reaction:", err);
    }
  }
);

client.login(process.env.DISCORD_BOT_TOKEN);

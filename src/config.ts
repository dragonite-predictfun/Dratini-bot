/**
 * Persistent bot configuration (channel allowlist, etc.)
 * Stored in data/config.json — survives restarts.
 */

import * as fs from "fs";
import * as path from "path";

const DATA_DIR = path.join(__dirname, "..", "data");
const CONFIG_PATH = path.join(DATA_DIR, "config.json");

interface BotConfig {
  /** Channel IDs the bot will passively listen in. Empty = all channels. */
  allowedChannels: string[];
}

const DEFAULT_CONFIG: BotConfig = {
  allowedChannels: [],
};

function loadConfig(): BotConfig {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function saveConfig(config: BotConfig): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), "utf-8");
}

/**
 * Returns true if the bot should passively listen in this channel.
 * If the allowlist is empty, all channels are allowed.
 */
export function isChannelAllowed(channelId: string): boolean {
  const { allowedChannels } = loadConfig();
  if (allowedChannels.length === 0) return true;
  return allowedChannels.includes(channelId);
}

/** Adds a channel to the allowlist. Returns false if already present. */
export function addAllowedChannel(channelId: string): boolean {
  const config = loadConfig();
  if (config.allowedChannels.includes(channelId)) return false;
  config.allowedChannels.push(channelId);
  saveConfig(config);
  return true;
}

/** Removes a channel from the allowlist. Returns false if not present. */
export function removeAllowedChannel(channelId: string): boolean {
  const config = loadConfig();
  const idx = config.allowedChannels.indexOf(channelId);
  if (idx === -1) return false;
  config.allowedChannels.splice(idx, 1);
  saveConfig(config);
  return true;
}

/** Returns the current allowlist. */
export function getAllowedChannels(): string[] {
  return loadConfig().allowedChannels;
}

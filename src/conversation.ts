/**
 * In-memory conversation context per channel.
 * Keeps a rolling window of the last MAX_TURNS messages (user + assistant).
 * Entries older than MAX_AGE_MS are pruned automatically.
 */

const MAX_TURNS = 10;
const MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes

interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

const store = new Map<string, ConversationTurn[]>();

function pruneExpired(turns: ConversationTurn[]): ConversationTurn[] {
  const cutoff = Date.now() - MAX_AGE_MS;
  return turns.filter((t) => t.timestamp > cutoff);
}

/** Returns the current conversation history for a channel (without timestamps). */
export function getHistory(
  channelId: string
): { role: "user" | "assistant"; content: string }[] {
  const raw = store.get(channelId) ?? [];
  const fresh = pruneExpired(raw);
  store.set(channelId, fresh);
  return fresh.map(({ role, content }) => ({ role, content }));
}

/** Appends a turn to the channel's conversation window. */
export function appendTurn(
  channelId: string,
  role: "user" | "assistant",
  content: string
): void {
  const raw = pruneExpired(store.get(channelId) ?? []);
  raw.push({ role, content, timestamp: Date.now() });
  // Trim to window size
  if (raw.length > MAX_TURNS) raw.splice(0, raw.length - MAX_TURNS);
  store.set(channelId, raw);
}

/** Returns true if the channel has a live (non-expired) conversation. */
export function hasActiveContext(channelId: string): boolean {
  return getHistory(channelId).length > 0;
}

/** Clears the conversation for a channel (e.g. after a long silence). */
export function clearHistory(channelId: string): void {
  store.delete(channelId);
}

import * as fs from "fs";
import * as path from "path";

const FEEDBACK_PATH = path.join(__dirname, "..", "data", "feedback.jsonl");

export interface FeedbackEntry {
  messageId: string;
  question: string;
  answer: string;
  signal: "positive" | "negative";
  reactor: string;
  timestamp: string;
}

export function logFeedback(entry: FeedbackEntry): void {
  const line = JSON.stringify(entry) + "\n";
  fs.appendFileSync(FEEDBACK_PATH, line, "utf-8");
}

export function getFeedbackCount(): { positive: number; negative: number } {
  try {
    const content = fs.readFileSync(FEEDBACK_PATH, "utf-8").trim();
    if (!content) return { positive: 0, negative: 0 };

    const entries = content.split("\n").map((l) => JSON.parse(l) as FeedbackEntry);
    return {
      positive: entries.filter((e) => e.signal === "positive").length,
      negative: entries.filter((e) => e.signal === "negative").length,
    };
  } catch {
    return { positive: 0, negative: 0 };
  }
}

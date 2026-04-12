import * as fs from "fs";
import * as path from "path";

const DATA_DIR = path.join(__dirname, "..", "data");
const KNOWLEDGE_PATH = path.join(DATA_DIR, "knowledge.md");
const LEARNED_PATH = path.join(DATA_DIR, "learned.jsonl");

export interface LearnedEntry {
  id: string;
  type: "teach" | "correction";
  question: string;
  answer: string;
  author: string;
  timestamp: string;
  deleted: boolean;
}

export function loadKnowledgeBase(): string {
  try {
    return fs.readFileSync(KNOWLEDGE_PATH, "utf-8");
  } catch (err) {
    console.error("Failed to load knowledge.md:", err);
    return "";
  }
}

export function loadLearnedEntries(): LearnedEntry[] {
  try {
    const content = fs.readFileSync(LEARNED_PATH, "utf-8").trim();
    if (!content) return [];
    return content
      .split("\n")
      .map((line) => JSON.parse(line) as LearnedEntry)
      .filter((entry) => !entry.deleted);
  } catch (err) {
    return [];
  }
}

export function appendLearnedEntry(entry: LearnedEntry): void {
  const line = JSON.stringify(entry) + "\n";
  fs.appendFileSync(LEARNED_PATH, line, "utf-8");
}

export function markLearnedEntryDeleted(entryId: string): boolean {
  try {
    const content = fs.readFileSync(LEARNED_PATH, "utf-8").trim();
    if (!content) return false;

    const lines = content.split("\n");
    let found = false;
    const updatedLines = lines.map((line) => {
      const entry = JSON.parse(line) as LearnedEntry;
      if (entry.id === entryId && !entry.deleted) {
        entry.deleted = true;
        found = true;
        return JSON.stringify(entry);
      }
      return line;
    });

    if (found) {
      fs.writeFileSync(LEARNED_PATH, updatedLines.join("\n") + "\n", "utf-8");
    }
    return found;
  } catch (err) {
    console.error("Failed to mark entry deleted:", err);
    return false;
  }
}

export function assembleKnowledgeContext(): string {
  const base = loadKnowledgeBase();
  const learned = loadLearnedEntries();

  let context = base;

  if (learned.length > 0) {
    context += "\n\n## Additional Learned Information\n\n";
    context += "The following Q&A pairs were taught or corrected by community members:\n\n";
    for (const entry of learned) {
      context += `**Q:** ${entry.question}\n**A:** ${entry.answer}\n\n`;
    }
  }

  return context;
}

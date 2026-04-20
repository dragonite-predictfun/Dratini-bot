/**
 * Single-instance launcher for the Predict Bot.
 * Writes a PID file on start, removes it on exit.
 * If a PID file already exists and that process is alive, exits with an error.
 */

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const PID_FILE = path.join(__dirname, "bot.pid");

// --- Check for existing instance ---
if (fs.existsSync(PID_FILE)) {
  const oldPid = parseInt(fs.readFileSync(PID_FILE, "utf-8").trim(), 10);
  let alive = false;
  try {
    process.kill(oldPid, 0); // Signal 0 = check existence only
    alive = true;
  } catch {
    // Process is dead — stale PID file, safe to continue
  }

  if (alive) {
    console.error(
      `\n⛔  Bot is already running (PID ${oldPid}). Stop it first:\n` +
      `    node stop.js\n`
    );
    process.exit(1);
  } else {
    fs.unlinkSync(PID_FILE); // Clean up stale file
  }
}

// --- Build first ---
console.log("🔨 Building...");
const { execSync } = require("child_process");
try {
  execSync("npm run build", { stdio: "inherit", cwd: __dirname });
} catch {
  console.error("Build failed — bot not started.");
  process.exit(1);
}

// --- Launch bot ---
const bot = spawn("node", ["dist/index.js"], {
  cwd: __dirname,
  stdio: "inherit",
  detached: false,
});

fs.writeFileSync(PID_FILE, String(bot.pid), "utf-8");
console.log(`\n✅  Bot started (PID ${bot.pid})\n`);

// --- Cleanup on exit ---
function cleanup() {
  try { fs.unlinkSync(PID_FILE); } catch {}
}

bot.on("exit", (code) => {
  cleanup();
  console.log(`Bot exited with code ${code}`);
  process.exit(code ?? 0);
});

process.on("SIGINT", () => { bot.kill("SIGINT"); });
process.on("SIGTERM", () => { bot.kill("SIGTERM"); });

/**
 * Gracefully stops the running bot instance using the PID file.
 */

const fs = require("fs");
const path = require("path");

const PID_FILE = path.join(__dirname, "bot.pid");

if (!fs.existsSync(PID_FILE)) {
  console.log("No bot.pid found — bot is not running (or was started manually).");
  process.exit(0);
}

const pid = parseInt(fs.readFileSync(PID_FILE, "utf-8").trim(), 10);

try {
  process.kill(pid, "SIGTERM");
  fs.unlinkSync(PID_FILE);
  console.log(`✅  Stopped bot (PID ${pid})`);
} catch (err) {
  console.error(`Failed to stop PID ${pid}:`, err.message);
  // Clean up stale file anyway
  try { fs.unlinkSync(PID_FILE); } catch {}
  process.exit(1);
}

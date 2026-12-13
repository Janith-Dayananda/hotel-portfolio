import { spawn } from "node:child_process";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiPort = process.env.PORT || "5000";
const processes = [
  spawn(process.execPath, ["--watch", "server.js"], { cwd: root, stdio: "inherit", env: { ...process.env, PORT: apiPort } }),
  spawn("npm", ["--prefix", "frontend", "run", "dev"], { cwd: root, stdio: "inherit", env: { ...process.env, API_PORT: apiPort }, shell: process.platform === "win32" }),
];
let stopping = false;
function stop(signal = "SIGINT") {
  if (stopping) return;
  stopping = true;
  for (const child of processes) if (child.exitCode === null) child.kill(signal);
}
process.once("SIGINT", () => stop("SIGINT"));
process.once("SIGTERM", () => stop("SIGTERM"));
for (const child of processes) {
  child.once("error", (error) => { console.error(error.message); stop("SIGTERM"); });
  child.once("exit", (code) => {
    if (!stopping) {
      process.exitCode = code ?? 1;
      stop("SIGTERM");
    }
  });
}

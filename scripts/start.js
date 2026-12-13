import { spawn } from "node:child_process";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, "backend", ".env"), override: false });
const dist = path.join(root, "frontend", "dist");
const sourceRoots = ["frontend/src", "frontend/public"]
  .map((entry) => path.join(root, entry));
const buildInputs = ["frontend/index.html", "frontend/vite.config.js", "frontend/package.json", "frontend/package-lock.json"]
  .map((entry) => path.join(root, entry));

async function latestMtime(file) {
  let info;
  try { info = await stat(file); } catch { return 0; }
  if (!info.isDirectory()) return info.mtimeMs;
  const children = await readdir(file, { withFileTypes: true });
  const times = await Promise.all(children.map((child) => latestMtime(path.join(file, child.name))));
  return Math.max(info.mtimeMs, ...times);
}

async function buildIsCurrent() {
  const outputTime = await latestMtime(dist);
  if (!outputTime || !(await stat(path.join(dist, "index.html")).catch(() => null))) return false;
  const inputTimes = await Promise.all([...buildInputs, ...sourceRoots].map(latestMtime));
  return Math.max(...inputTimes) <= outputTime;
}

async function ensureBuild() {
  if (await buildIsCurrent()) return;
  console.log("Frontend build is missing or out of date. Building...");
  await new Promise((resolve, reject) => {
    const child = spawn("npm", ["--prefix", "frontend", "run", "build"], { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
    child.once("error", reject);
    child.once("exit", (code) => code === 0 ? resolve() : reject(new Error(`Frontend build exited with code ${code}`)));
  });
}

function browserAllowed() {
  if (process.env.OPEN_BROWSER?.toLowerCase() === "false" || process.env.CI || process.env.VERCEL || process.env.NODE_ENV === "production") return false;
  if (process.env.HEADLESS || process.env.CHROME_HEADLESS) return false;
  if (process.platform === "linux" && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) return false;
  return true;
}

function openBrowser(url) {
  const commands = process.platform === "darwin"
    ? ["open", [url]]
    : process.platform === "win32"
      ? ["cmd", ["/c", "start", "", url]]
      : ["xdg-open", [url]];
  try {
    const child = spawn(commands[0], commands[1], { detached: true, stdio: "ignore", windowsHide: true });
    child.once("error", (error) => console.warn(`Could not open browser: ${error.message}`));
    child.unref();
  } catch (error) {
    console.warn(`Could not open browser: ${error.message}`);
  }
}

await ensureBuild();
const port = process.env.PORT || "5000";
const baseUrl = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [path.join(root, "server.js")], {
  cwd: root,
  stdio: ["inherit", "inherit", "inherit", "ipc"],
  env: { ...process.env, LOCAL_STARTUP: "1" },
});
let stopping = false;
const shutdown = (signal) => {
  if (stopping) return;
  stopping = true;
  if (server.exitCode === null) server.kill(signal);
};
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

const ready = await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => {
    shutdown("SIGTERM");
    reject(new Error("Application did not become ready within 60 seconds."));
  }, 60_000);
  const finish = (callback, value) => {
    clearTimeout(timeout);
    callback(value);
  };
  server.once("message", (message) => {
    if (message?.type === "ready") finish(resolve, true);
  });
  server.once("error", (error) => finish(reject, error));
  server.once("exit", (code) => {
    if (stopping) finish(resolve, false);
    else finish(reject, new Error(`Backend exited with code ${code}; startup could not complete.`));
  });
}).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
if (!ready) process.exit(0);

const checks = await Promise.all(["/", "/admin/login", "/case-study"].map(async (route) => {
  const response = await fetch(`${baseUrl}${route}`, { signal: AbortSignal.timeout(3000) });
  return { route, status: response.status };
})).catch((error) => {
  console.error(`Local website check failed: ${error.message}`);
  shutdown("SIGTERM");
  process.exit(1);
});
const failedCheck = checks.find(({ status }) => status !== 200);
if (failedCheck) {
  console.error(`Local website check failed: ${failedCheck.route} returned HTTP ${failedCheck.status}.`);
  shutdown("SIGTERM");
  process.exit(1);
}

console.log("========================================");
console.log(" Hotel Portfolio");
console.log("========================================");
console.log(" Frontend: Ready");
console.log(" Backend: Running");
console.log(" MongoDB: Connected");
console.log("");
console.log(` Public Website: ${baseUrl}`);
console.log(` Admin Panel:    ${baseUrl}/admin/login`);
console.log(` Case Study:     ${baseUrl}/case-study`);
console.log("");
if (browserAllowed()) {
  console.log(" Opening website in your default browser...");
  openBrowser(baseUrl);
} else {
  console.log(" Browser launch skipped (CI, headless, hosted, or OPEN_BROWSER=false).");
}
console.log("========================================");

server.once("exit", (code) => { process.exitCode = code ?? 0; });

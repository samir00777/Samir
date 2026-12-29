// Starts the FastAPI service on API_PORT (8000 unless set), and again after every change.
import { spawn } from "node:child_process";
import { watch } from "node:fs";
import net from "node:net";
import path from "node:path";

import { python, root } from "./find-python.mjs";

try {
  process.loadEnvFile();
} catch {
  // Without a .env file every setting has a default.
}
const port = process.env.API_PORT ?? "8000";

// Windows lets two servers listen on one port, and then the older one answers. Check first.
const taken = await new Promise((resolve) => {
  const socket = net.connect({ host: "127.0.0.1", port: Number(port) });
  socket.once("connect", () => resolve(true) || socket.destroy());
  socket.once("error", () => resolve(false));
});
if (taken) {
  console.error(`Port ${port} is in use. Set API_PORT to a free port, for example 8010.`);
  process.exit(1);
}

let child;
let restarting = false;

function start() {
  restarting = false;
  child = spawn(python, ["-m", "uvicorn", "api.index:app", "--port", port], {
    cwd: root,
    stdio: "inherit",
  });
  child.on("exit", (code) => {
    if (restarting) start();
    // A mistake in the code stops the API, but the next change starts it again.
    else console.error(`The API stopped (code ${code}). It starts again after the next change.`);
  });
}

// Uvicorn's own --reload sends Ctrl+C to the whole window on Windows, which also ends the website.
let timer;
function onChange(_, file) {
  if (!/\.(py|json|mdx)$/.test(file ?? "")) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    console.log(`${file} changed, starting the API again.`);
    if (child.exitCode !== null || child.signalCode !== null) return start();
    restarting = true;
    child.kill();
  }, 300);
}

start();
for (const folder of ["api", "content"]) {
  watch(path.join(root, folder), { recursive: true }, onChange);
}
process.on("exit", () => child.kill());
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit());

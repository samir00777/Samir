// Starts the FastAPI service with reload, on API_PORT (8000 unless set).
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";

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

const python = path.join(import.meta.dirname, "python.mjs");
const reload = ["--reload", "--reload-dir", "api", "--reload-dir", "content"];
const child = spawn(
  process.execPath,
  [python, "-m", "uvicorn", "api.index:app", ...reload, "--port", port],
  { stdio: "inherit" },
);
child.on("exit", (code) => process.exit(code ?? 1));

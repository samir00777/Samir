// Runs the project's Python with the given arguments, on Windows, macOS and Linux.
import { spawn } from "node:child_process";

import { python, root } from "./find-python.mjs";

const child = spawn(python, process.argv.slice(2), { cwd: root, stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 1));

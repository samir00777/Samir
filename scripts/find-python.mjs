import { existsSync } from "node:fs";
import path from "node:path";

export const root = path.join(import.meta.dirname, "..");

/** The Python of the project's own environment, on Windows, macOS and Linux. */
export const python =
  [
    path.join(root, ".venv", "Scripts", "python.exe"),
    path.join(root, ".venv", "bin", "python"),
  ].find((file) => existsSync(file)) ?? "python";

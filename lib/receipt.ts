import type { Receipt } from "@/types/content";

export interface ReceiptInfo {
  kind: "public" | "internal" | "private";
  /** One line that says where the proof lives, for the tooltip. */
  source: string;
}

const GITHUB_FILE =
  /^https:\/\/github\.com\/[^/]+\/([^/]+)(?:\/(?:blob|tree)\/[^/]+\/([^#]+))?(?:#(.+))?$/;

/** Explains a receipt: which repository, file and lines hold the proof. */
export function describeReceipt(receipt: Receipt): ReceiptInfo {
  if (receipt.url === null) {
    return { kind: "private", source: "Private repository. I can walk you through it on a call." };
  }
  if (receipt.url.startsWith("/")) return { kind: "internal", source: "On this site" };

  const [, repo, file, anchor] = GITHUB_FILE.exec(receipt.url) ?? [];
  if (!repo) return { kind: "public", source: new URL(receipt.url).hostname };
  const lines = /^L(\d+)(?:-L(\d+))?$/.exec(anchor ?? "");
  const where = lines ? (lines[2] ? `, lines ${lines[1]}–${lines[2]}` : `, line ${lines[1]}`) : "";
  return { kind: "public", source: `${repo} on GitHub · ${file ?? "repository"}${where}` };
}

export interface AskSource {
  id: string;
  title: string;
  url: string;
}

export type AskResult =
  { status: "answered"; sources: AskSource[] } | { status: "failed"; message: string };

const FAILED: AskResult = {
  status: "failed",
  message: "The assistant isn’t available right now. Email me instead.",
};

/** The answer without its [source] marks, which appear as links below it. */
export function withoutMarks(answer: string): string {
  return answer.replace(/\s?\[[a-z0-9-]+\]/g, "").replace(/\s?\[[a-z0-9-]*$/, "");
}

interface ServerEvent {
  name: string;
  data: { text?: string; sources?: AskSource[]; message?: string };
}

/** Splits a stream of server-sent events, however the network cuts it. */
async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ServerEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    rest += decoder.decode(value, { stream: true });
    const blocks = rest.split("\n\n");
    rest = blocks.pop() ?? "";
    for (const block of blocks) {
      const name = /^event: (.*)$/m.exec(block)?.[1];
      const data = /^data: (.*)$/m.exec(block)?.[1];
      if (name && data) yield { name, data: JSON.parse(data) as ServerEvent["data"] };
    }
  }
}

/** Sends a question and hands over the answer word by word. */
export async function askQuestion(
  question: string,
  onText: (answer: string) => void,
): Promise<AskResult> {
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal: AbortSignal.timeout(35_000),
    });
    if (!response.ok || !response.body) {
      const { error } = (await response.json()) as { error?: { message?: string } };
      const helpful = response.status === 429 || response.status === 422;
      return helpful && error?.message ? { status: "failed", message: error.message } : FAILED;
    }
    let answer = "";
    for await (const { name, data } of readEvents(response.body)) {
      if (name === "token") onText((answer += data.text ?? ""));
      if (name === "sources") return { status: "answered", sources: data.sources ?? [] };
      if (name === "error") return FAILED;
    }
    return FAILED;
  } catch {
    return FAILED;
  }
}

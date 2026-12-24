/** Keyword, string, function, constant, comment, or plain text. */
export type TokenKind = "k" | "s" | "f" | "n" | "c" | "";
export type CodeLine = [kind: TokenKind, text: string][];
export type HighlightedCode = Record<string, CodeLine[]>;

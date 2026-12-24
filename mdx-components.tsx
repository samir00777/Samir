import type { MDXComponents } from "mdx/types";

/** Required by @next/mdx. Each page passes its own components to the text it renders. */
export function useMDXComponents(): MDXComponents {
  return {};
}

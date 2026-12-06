export type TextPart = { kind: "text"; value: string } | { kind: "math"; value: string; block: boolean };

const MATH = /\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$|\\\(([\s\S]+?)\\\)/g;

/** Splits text into plain parts and maths written as \( ... \), \[ ... \] or $$ ... $$. */
export function splitMath(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(MATH)) {
    const start = match.index;
    if (start > last) parts.push({ kind: "text", value: text.slice(last, start) });
    const block = match[1] ?? match[2];
    const value = (block ?? match[3] ?? "").trim();
    if (value) parts.push({ kind: "math", value, block: block !== undefined });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", value: text.slice(last) });
  return parts;
}

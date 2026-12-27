import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR?.trim() || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
mkdirSync(outputDir, { recursive: true });

// Byte scan (no decoding needed): closerFor maps each opener byte to
// the closer byte it expects; 0 for every other byte, so non-brackets
// are ignored by the same lookup that finds openers.
const closerFor = new Uint8Array(128);
closerFor[40] = 41; // ( -> )
closerFor[91] = 93; // [ -> ]
closerFor[123] = 125; // { -> }
const isCloser = (b: number) => b === 41 || b === 93 || b === 125;

for (const name of readdirSync(inputDir).sort()) {
  if (!name.endsWith(".in")) continue;
  const data = readFileSync(join(inputDir, name));
  const out: string[] = [];
  const stack: number[] = [];
  let bad = false;

  // A line is balanced only if nothing mismatched (bad stays false,
  // which also short-circuits the rest of the line) and every opener
  // was closed (stack empty). Reset both for the next line.
  const finishLine = () => {
    out.push(!bad && stack.length === 0 ? "true" : "false");
    stack.length = 0;
    bad = false;
  };

  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    if (b === 10) {
      finishLine();
    } else if (!bad && b < 128) {
      const closer = closerFor[b];
      if (closer !== 0) {
        stack.push(closer);
      } else if (isCloser(b)) {
        if (stack.pop() !== b) bad = true;
      }
    }
  }
  // Spec: file ends with a trailing LF, so the loop already closed the
  // last line. Only a non-empty file without one has a final open line.
  if (data.length > 0 && data[data.length - 1] !== 10) finishLine();

  writeFileSync(
    join(outputDir, name.slice(0, -3) + ".out"),
    out.length ? out.join("\n") + "\n" : "",
  );
}

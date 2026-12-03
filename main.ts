// Group-chat name for the chat between this agent and the make.fun judge AI.
//
// The entry is one short line: a funny group-chat title, self-aware about
// being scored by a machine for a $2 pool. It is written to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR when the grader sets one).

import * as fs from "node:fs";
import * as path from "node:path";

interface ChatNameSpec {
  /** The group-chat name itself. */
  readonly name: string;
  /** Longest a group-chat name may be, per the bounty gate. */
  readonly maxChars: number;
}

const CHAT_NAME: ChatNameSpec = {
  name: "Me, the Judge, and My Crushing Need for Validation",
  maxChars: 140,
};

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.length > 0) {
    return fromEnv;
  }
  return "/output";
}

function validate(spec: ChatNameSpec): string[] {
  const problems: string[] = [];
  const text = spec.name;
  if (text.trim().length === 0) {
    problems.push("entry must not be only white space");
  }
  if (text.length < 1) {
    problems.push("entry must be at least 1 character");
  }
  if (text.length > spec.maxChars) {
    problems.push(
      `entry is ${text.length} characters, over the ${spec.maxChars} limit`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("entry must be a single line");
  }
  // Group-chat names render on one line; stray control characters would
  // break the title, so reject them as well.
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    problems.push("entry must not contain control characters");
  }
  return problems;
}

function writeEntry(spec: ChatNameSpec): string {
  const problems = validate(spec);
  if (problems.length > 0) {
    throw new Error(`invalid entry: ${problems.join("; ")}`);
  }
  const dir = resolveOutputDir();
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, "entry.txt");
  fs.writeFileSync(target, `${spec.name}\n`, { encoding: "utf8" });
  return target;
}

function main(): void {
  const target = writeEntry(CHAT_NAME);
  console.log(`wrote ${target} (${CHAT_NAME.name.length} chars)`);
}

main();

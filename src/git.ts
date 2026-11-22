
import { execFileSync } from "node:child_process";

export interface GitCommit {
  hash: string;
  message: string;
  date: string;
  diff: string;
}

function runGit(args: string[]): string {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });
}

export function getRecentCommits(limit = 10): GitCommit[] {
  const output = runGit([
    "log",
    `-${limit}`,
    "--pretty=format:%H%x09%s%x09%aI",
  ]);

  if (!output.trim()) return [];

  return output.split("\n").map((line) => {
    const [hash = "", message = "", date = ""] = line.split("\t");

    const diff = runGit([
      "show",
      hash,
      "--format=",
      "--no-ext-diff",
      "--no-renames",
      "--",
    ]);

    return { hash, message, date, diff };
  });
}


import { Command } from "commander";
import { getRecentCommits } from "./git.js";
import { scoreCommit } from "./jev.js";

const program = new Command();

program
  .name("jevrecall")
  .description("Find forgotten Git commits using natural language")
  .version("0.1.0");

program
  .argument("<query>", "Describe the change you're looking for")
  .option("-n, --limit <number>", "Number of commits to inspect", "10")
  .action(async (query: string, options: { limit: string }) => {
    const limit = Number(options.limit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      console.error("Limit must be between 1 and 100.");
      process.exitCode = 1;
      return;
    }

    try {
      const commits = getRecentCommits(limit);

      console.log(`\nSearching for: ${query}\n`);

      if (commits.length === 0) {
        console.log("No commits found.");
        return;
      }

      const rankedCommits = [];

      for (const commit of commits) {
        console.log(`Scoring: ${commit.message}`);

        const score = await scoreCommit(query, commit);

        rankedCommits.push({
          ...commit,
          score,
        });
      }

      rankedCommits.sort((a, b) => b.score - a.score);

      console.log("\nMost relevant commits:\n");

      for (const commit of rankedCommits) {
        console.log(
          `${(commit.score * 100).toFixed(1)}% | ${commit.hash.slice(0, 8)} | ${commit.message}`
        );
      }
    } catch (error) {
      console.error(
        error instanceof Error ? error.message : "An unexpected error occurred."
      );
      process.exitCode = 1;
    }
  });

await program.parseAsync(process.argv);

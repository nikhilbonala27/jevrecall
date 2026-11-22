import { config } from "dotenv";
import { fileURLToPath } from "node:url";

config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
});

const JEV_API_URL = "https://jevmodel.app/api/v1/systemone";

export interface CommitForRanking {
  message: string;
  diff: string;
}

export async function scoreCommit(
  query: string,
  commit: CommitForRanking
): Promise<number> {
  const apiKey = process.env.JEVMODEL_API_KEY;

  if (!apiKey) {
    throw new Error("JEVMODEL_API_KEY is missing from .env");
  }

  const response = await fetch(JEV_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      state: {
        query,
        commitMessage: commit.message,
        // Limit patch size to reduce token usage.
        diff: commit.diff.slice(0, 1500),
      },
      questions: {
        relevant: {
          type: "noul",
          instructions:
            "Does this Git commit address the bug, fix, or change described in the query?",
          criteria: {
            true: "The commit directly addresses the described change.",
            false: "The commit is unrelated to the described change.",
          },
        },
      },
    }),
  });

  const result: unknown = await response.json();

  if (!response.ok) {
    throw new Error(`Jev API returned HTTP ${response.status}`);
  }

  if (
    typeof result !== "object" ||
    result === null ||
    !("code" in result) ||
    result.code !== 0 ||
    !("data" in result) ||
    typeof result.data !== "object" ||
    result.data === null ||
    !("answers" in result.data)
  ) {
    throw new Error("Unexpected Jev API response");
  }

  const data = result.data as {
    answers?: {
      relevant?: {
        noul?: number;
      };
    };
  };

  const score = data.answers?.relevant?.noul;

  if (
    typeof score !== "number" ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 1
  ) {
    throw new Error("Invalid relevance score from Jev API");
  }

  return score;
}

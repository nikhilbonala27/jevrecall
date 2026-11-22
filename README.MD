# JevRecall

A lightweight Git history search tool designed to reduce token usage in AI coding agents.

Instead of having a large LLM inspect multiple commits and diffs, JevRecall uses the **Jev model** to find relevant commits using natural language.

## Usage

```bash
npx tsx ../jevrecall/src/index.ts "Find a fix for CI" --limit 10
```

Example output:

```text
94.0% | 7821031c | Fix CI
3.0% | e9c026c6 | Meta tweaks
```

## Setup

Requires Node.js 20+, Git, and a JevModel API key.

```bash
git clone https://github.com/YOUR_USERNAME/jevrecall.git
cd jevrecall
npm install
```

Create a `.env` file:

```env
JEVMODEL_API_KEY=your_api_key_here
```

Run JevRecall from the Git repository you want to search.

## Status

Early version. Currently searches recent commits and ranks them by relevance. More efficient retrieval is planned.

**Goal:** Reduce the tokens needed by a main AI agent to find relevant Git history. Token savings have not yet been benchmarked.
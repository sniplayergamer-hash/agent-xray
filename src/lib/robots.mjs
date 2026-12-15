export const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ClaudeBot",
  "Google-Extended",
  "PerplexityBot",
  "CCBot"
];

export function parseAiBotRules(robotsTxt) {
  const results = {};
  for (const bot of AI_BOTS) results[bot] = "unspecified";
  if (!robotsTxt) return results;

  let activeAgents = [];
  let wildcardDisallowAll = false;

  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const line = rawLine.split("#")[0].trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const val = line.slice(colon + 1).trim();

    if (key === "user-agent") {
      activeAgents = [val];
    } else if (key === "disallow" || key === "allow") {
      for (const agent of activeAgents) {
        if (agent === "*" && key === "disallow" && val === "/") {
          wildcardDisallowAll = true;
        }
        const matched = AI_BOTS.find((b) => b.toLowerCase() === agent.toLowerCase());
        if (matched) {
          if (key === "disallow" && val === "/") results[matched] = "blocked";
          else if (key === "allow" && val === "/") results[matched] = "allowed";
          else if (key === "disallow" && val === "") results[matched] = "allowed";
        }
      }
    }
  }

  if (wildcardDisallowAll) {
    for (const bot of AI_BOTS) {
      if (results[bot] === "unspecified") results[bot] = "blocked (*)";
    }
  }
  return results;
}

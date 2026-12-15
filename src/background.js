import { parseAiBotRules } from "./lib/robots.mjs";

const MAX_ROBOTS_CHARS = 100_000;

async function probeUrl(url, maxChars = 400) {
  try {
    const res = await fetch(url, { method: "GET", cache: "no-store" });
    if (!res.ok) return { found: false, status: res.status };
    const text = await res.text();
    return {
      found: true,
      status: res.status,
      size: text.length,
      preview: text.slice(0, maxChars)
    };
  } catch (err) {
    return { found: false, error: String(err) };
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "PROBE_SITE") return false;
  (async () => {
    const origin = new URL(msg.url).origin;
    const [llmsTxt, llmsFullTxt, robots] = await Promise.all([
      probeUrl(`${origin}/llms.txt`, 400),
      probeUrl(`${origin}/llms-full.txt`, 400),
      probeUrl(`${origin}/robots.txt`, MAX_ROBOTS_CHARS)
    ]);
    const aiBots = parseAiBotRules(robots.found ? robots.preview : "");
    sendResponse({ origin, llmsTxt, llmsFullTxt, aiBots });
  })();
  return true;
});

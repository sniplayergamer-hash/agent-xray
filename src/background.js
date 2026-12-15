import { parseAiBotRules } from "./lib/robots.mjs";

async function probeUrl(url) {
  try {
    const res = await fetch(url, { method: "GET", cache: "no-store" });
    if (!res.ok) return { found: false, status: res.status };
    const text = await res.text();
    return { found: true, status: res.status, size: text.length, preview: text.slice(0, 400) };
  } catch (err) {
    return { found: false, error: String(err) };
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "PROBE_SITE") return false;
  (async () => {
    const origin = new URL(msg.url).origin;
    const [llmsTxt, llmsFullTxt, robots] = await Promise.all([
      probeUrl(`${origin}/llms.txt`),
      probeUrl(`${origin}/llms-full.txt`),
      probeUrl(`${origin}/robots.txt`)
    ]);
    const aiBots = parseAiBotRules(robots.found ? robots.preview : "");
    sendResponse({ origin, llmsTxt, llmsFullTxt, aiBots });
  })();
  return true;
});

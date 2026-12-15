import { htmlToCleanMarkdown } from "./lib/markdown.mjs";
import { scanTextForInjections } from "./lib/injection-rules.mjs";

function inspectPageInTab() {
  const hiddenFindings = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
  let node;
  while ((node = walker.nextNode())) {
    const cs = window.getComputedStyle(node);
    const fontSize = parseFloat(cs.fontSize || "16");
    const opacity = parseFloat(cs.opacity || "1");
    const hidden =
      cs.display === "none" ||
      cs.visibility === "hidden" ||
      opacity <= 0.05 ||
      fontSize <= 1 ||
      (cs.color && cs.color === cs.backgroundColor);
    const text = (node.textContent || "").trim();
    if (hidden && text.length > 15 && text.length < 1500) {
      hiddenFindings.push({ context: "hidden-dom", text });
    }
  }

  const commentWalker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_COMMENT);
  let comment;
  while ((comment = commentWalker.nextNode())) {
    const val = (comment.nodeValue || "").trim();
    if (val.length > 15) hiddenFindings.push({ context: "html-comment", text: val });
  }

  const mainEl = document.querySelector("main, article") || document.body;
  return {
    url: location.href,
    html: mainEl.innerHTML,
    hiddenCandidates: hiddenFindings.slice(0, 80)
  };
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.startsWith("http")) {
    document.getElementById("status").textContent = "Open an http/https page to inspect.";
    return;
  }

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: inspectPageInTab
  });

  const md = htmlToCleanMarkdown(result.html, result.url);
  const copyBtn = document.getElementById("copy-md");
  copyBtn.textContent = `Copy Clean Markdown (~${md.tokens} tokens)`;
  copyBtn.onclick = async () => {
    await navigator.clipboard.writeText(md.markdown);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = `Copy Clean Markdown (~${md.tokens} tokens)`), 1500);
  };

  const findings = [];
  for (const c of result.hiddenCandidates) {
    findings.push(...scanTextForInjections(c.text, c.context));
  }
  const ul = document.getElementById("findings");
  if (findings.length === 0) {
    ul.innerHTML = "<li style='border-left-color:#3fb950'>No hidden prompt-injection patterns detected.</li>";
  } else {
    ul.innerHTML = findings
      .map((f) => `<li><strong>${f.label}</strong> (${f.context})<br/><small>${f.excerpt}</small></li>`)
      .join("");
  }

  chrome.runtime.sendMessage({ type: "PROBE_SITE", url: tab.url }, (probe) => {
    if (!probe) return;
    document.getElementById("status").textContent = probe.origin;
    const badges = document.getElementById("llms-badges");
    badges.innerHTML =
      `<span class="pill ${probe.llmsTxt?.found ? "ok" : ""}">llms.txt: ${probe.llmsTxt?.found ? "FOUND" : "missing"}</span>` +
      `<span class="pill ${probe.llmsFullTxt?.found ? "ok" : ""}">llms-full.txt: ${probe.llmsFullTxt?.found ? "FOUND" : "missing"}</span>`;

    const grid = document.getElementById("bot-grid");
    grid.innerHTML = Object.entries(probe.aiBots || {})
      .map(([bot, state]) => `<span class="pill ${state.startsWith("blocked") ? "warn" : "ok"}">${bot}: ${state}</span>`)
      .join("");
  });
}

init();

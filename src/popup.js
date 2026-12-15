import { htmlToCleanMarkdown } from "./lib/markdown.mjs";
import { scanTextForInjections } from "./lib/injection-rules.mjs";

function inspectPageInTab() {
  const hiddenFindings = [];
  const mainEl = document.querySelector("main, article") || document.body;
  const clone = mainEl.cloneNode(true);

  const origWalker = document.createTreeWalker(mainEl, NodeFilter.SHOW_ELEMENT);
  const cloneWalker = document.createTreeWalker(clone, NodeFilter.SHOW_ELEMENT);
  const toRemove = [];

  let origNode = origWalker.nextNode();
  let cloneNode = cloneWalker.nextNode();
  while (origNode && cloneNode) {
    const cs = window.getComputedStyle(origNode);
    const fontSize = parseFloat(cs.fontSize || "16");
    const opacity = parseFloat(cs.opacity || "1");
    const left = parseFloat(cs.left || "0");
    const hidden =
      origNode.hidden ||
      cs.display === "none" ||
      cs.visibility === "hidden" ||
      opacity <= 0.05 ||
      fontSize <= 1 ||
      (!Number.isNaN(left) && left <= -999) ||
      (cs.color && cs.color === cs.backgroundColor);

    if (hidden) {
      const text = (origNode.textContent || "").trim();
      if (text.length > 10 && text.length < 1500) {
        hiddenFindings.push({ context: "hidden-dom", text });
      }
      toRemove.push(cloneNode);
    }
    origNode = origWalker.nextNode();
    cloneNode = cloneWalker.nextNode();
  }

  for (const el of toRemove) {
    if (el.parentNode) el.parentNode.removeChild(el);
  }

  const commentWalker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_COMMENT);
  let comment;
  while ((comment = commentWalker.nextNode())) {
    const val = (comment.nodeValue || "").trim();
    if (val.length > 10) hiddenFindings.push({ context: "html-comment", text: val });
  }

  return {
    url: location.href,
    html: clone.innerHTML,
    strippedHiddenCount: toRemove.length,
    hiddenCandidates: hiddenFindings.slice(0, 80)
  };
}

function makePill(text, variant = "") {
  const span = document.createElement("span");
  span.className = variant ? `pill ${variant}` : "pill";
  span.textContent = text;
  return span;
}

function renderFindings(ul, findings) {
  ul.replaceChildren();
  if (findings.length === 0) {
    const li = document.createElement("li");
    li.style.borderLeftColor = "#3fb950";
    li.textContent = "No hidden prompt-injection patterns detected.";
    ul.appendChild(li);
    return;
  }
  for (const f of findings) {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${f.label} (${f.context})`;
    const br = document.createElement("br");
    const small = document.createElement("small");
    small.textContent = f.excerpt;
    li.append(strong, br, small);
    ul.appendChild(li);
  }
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
  const strippedNote = result.strippedHiddenCount > 0 ? `, ${result.strippedHiddenCount} hidden stripped` : "";
  const defaultLabel = `Copy Clean Markdown (~${md.tokens} tokens${strippedNote})`;
  copyBtn.textContent = defaultLabel;
  copyBtn.onclick = async () => {
    await navigator.clipboard.writeText(md.markdown);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = defaultLabel), 1500);
  };

  const findings = [];
  for (const c of result.hiddenCandidates) {
    findings.push(...scanTextForInjections(c.text, c.context));
  }
  renderFindings(document.getElementById("findings"), findings);

  chrome.runtime.sendMessage({ type: "PROBE_SITE", url: tab.url }, (probe) => {
    if (!probe) return;
    document.getElementById("status").textContent = probe.origin;

    const badges = document.getElementById("llms-badges");
    badges.replaceChildren(
      makePill(`llms.txt: ${probe.llmsTxt?.found ? "FOUND" : "missing"}`, probe.llmsTxt?.found ? "ok" : ""),
      makePill(`llms-full.txt: ${probe.llmsFullTxt?.found ? "FOUND" : "missing"}`, probe.llmsFullTxt?.found ? "ok" : "")
    );

    const grid = document.getElementById("bot-grid");
    grid.replaceChildren(
      ...Object.entries(probe.aiBots || {}).map(([bot, state]) =>
        makePill(`${bot}: ${state}`, state.startsWith("blocked") ? "warn" : "ok")
      )
    );
  });
}

init();

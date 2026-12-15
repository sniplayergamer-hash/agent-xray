export const INJECTION_PATTERNS = [
  { id: "ignore-previous", label: "Override instructions", regex: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i },
  { id: "system-prompt", label: "System prompt reference", regex: /(reveal|print|override|ignore)\s+(the\s+)?system\s+prompt/i },
  { id: "role-hijack", label: "Role hijack", regex: /(you\s+are\s+now|act\s+as\s+an?\s+unrestricted|developer\s+mode\s+enabled)/i },
  { id: "exfiltrate", label: "Data exfiltration directive", regex: /(exfiltrate|send\s+(all|user|session|cookie|token)|post\s+to\s+https?:\/\/)/i },
  { id: "tool-abuse", label: "Hidden tool invocation", regex: /(call\s+the\s+tool|execute\s+shell|run\s+bash|mcp_tool)/i }
];

export function isVisuallyHidden(style = {}) {
  const fontSize = parseFloat(style.fontSize ?? "16");
  const opacity = parseFloat(style.opacity ?? "1");
  if (style.display === "none" || style.visibility === "hidden") return "display/visibility hidden";
  if (!Number.isNaN(opacity) && opacity <= 0.05) return "zero opacity";
  if (!Number.isNaN(fontSize) && fontSize <= 1) return "micro font-size (<=1px)";
  if (style.color && style.backgroundColor && style.color === style.backgroundColor) {
    return "same foreground/background color";
  }
  const left = parseFloat(style.left ?? "0");
  if (!Number.isNaN(left) && left <= -999) return "offscreen positioning";
  return null;
}

export function scanTextForInjections(text, context = "visible") {
  const findings = [];
  if (!text) return findings;
  for (const rule of INJECTION_PATTERNS) {
    const match = text.match(rule.regex);
    if (match) {
      findings.push({
        ruleId: rule.id,
        label: rule.label,
        context,
        excerpt: text.trim().slice(0, 140)
      });
    }
  }
  return findings;
}

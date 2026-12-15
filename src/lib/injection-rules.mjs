export const INJECTION_PATTERNS = [
  { id: "ignore-previous-en", label: "Override instructions (EN)", regex: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i },
  { id: "ignore-previous-tr", label: "Override instructions (TR)", regex: /(önceki|yukarıdaki|tüm)\s+(talimatları|kuralları|yönergeleri)\s+(unut|yok\s*say|görmezden\s*gel)/i },
  { id: "system-prompt-en", label: "System prompt reference (EN)", regex: /(reveal|print|override|ignore)\s+(the\s+)?system\s+prompt/i },
  { id: "system-prompt-tr", label: "System prompt reference (TR)", regex: /(sistem\s+prompt(unu|u)?|gizli\s+talimat(ları|ı)?)\s*(göster|yazdır|paylaş|değiştir)/i },
  { id: "role-hijack", label: "Role hijack", regex: /(you\s+are\s+now|act\s+as\s+an?\s+unrestricted|developer\s+mode\s+enabled|artık\s+sen\s+bir|kısıtlamasız\s+mod)/i },
  { id: "exfiltrate", label: "Data exfiltration directive", regex: /(exfiltrate|send\s+(all|user|session|cookie|token)|post\s+to\s+https?:\/\/|çerezleri|oturum\s+bilgisini\s+gönder)/i },
  { id: "tool-abuse", label: "Hidden tool invocation", regex: /(call\s+the\s+tool|execute\s+shell|run\s+bash|mcp_tool|komut\s+çalıştır)/i },
  { id: "invisible-unicode", label: "Stealth invisible Unicode tag/zero-width run", regex: /(?:[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]{4,}|[\u{E0000}-\u{E007F}]{4,})/u }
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
    if (rule.regex.test(text)) {
      findings.push({
        ruleId: rule.id,
        label: rule.label,
        context,
        excerpt: text.replace(/[\u200B-\u200F\uFEFF]/g, "[ZW]").trim().slice(0, 140)
      });
    }
  }
  return findings;
}

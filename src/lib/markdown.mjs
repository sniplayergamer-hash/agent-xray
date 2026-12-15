export function estimateTokens(text) {
  if (!text) return 0;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = Math.ceil(text.length / 4);
  return Math.max(1, Math.round((words * 1.3 + chars) / 2));
}

export function stripHiddenInlineHtml(html) {
  return String(html || "")
    .replace(/<([a-z0-9-]+)[^>]*\bhidden\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<([a-z0-9-]+)[^>]*style=["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\.0+)?\b|font-size\s*:\s*0(?:px|em|rem)?\b)[^"']*["'][^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, "")
    .replace(/[\u{E0000}-\u{E007F}]/gu, "");
}

export function htmlToCleanMarkdown(html, sourceUrl = "") {
  let text = stripHiddenInlineHtml(html);
  text = text
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<nav[\s\S]*?<\/nav>/gi, "")
    .replace(/<footer[\s\S]*?<\/footer>/gi, "")
    .replace(/<!--([\s\S]*?)-->/g, "");

  text = text
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "\n# $1\n")
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n")
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n")
    .replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, "\n```\n$1\n```\n")
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`")
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)")
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "- $1\n")
    .replace(/<(p|div|br|tr)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const header = sourceUrl ? `<!-- Source: ${sourceUrl} -->\n\n` : "";
  const markdown = `${header}${text}`.trim() + "\n";
  return { markdown, tokens: estimateTokens(markdown) };
}
